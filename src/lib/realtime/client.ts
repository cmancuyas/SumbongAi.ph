import { emitRealtimeEvent, listenRealtimeBroadcast } from "@/lib/realtime/bus";
import { eventsFromPostgresChange } from "@/lib/realtime/map-payload";
import type {
  RealtimeConnection,
  RealtimeEvent,
  RealtimeTransport,
} from "@/lib/realtime/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const TABLES = [
  "sos_incidents",
  "sos_status_events",
  "sos_responses",
  "announcements",
  "flood_reports",
  "flood_photos",
  "flood_confirmations",
  "earthquakes",
  "earthquake_reports",
  "earthquake_damage_reports",
] as const;

type StatusListener = (status: RealtimeConnection) => void;

const statusListeners = new Set<StatusListener>();

let connection: RealtimeConnection = {
  status: "offline",
  transport: "offline",
  lastEventAt: null,
  lastEventType: null,
};

let retainers = 0;
let stopClient: (() => void) | null = null;

function setConnection(next: Partial<RealtimeConnection>) {
  connection = { ...connection, ...next };
  for (const listener of statusListeners) listener(connection);
}

export function getRealtimeStatus() {
  return connection;
}

export function subscribeRealtimeStatus(listener: StatusListener) {
  statusListeners.add(listener);
  listener(connection);
  return () => {
    statusListeners.delete(listener);
  };
}

function dispatch(event: RealtimeEvent) {
  emitRealtimeEvent(event);
  setConnection({
    lastEventAt: event.at,
    lastEventType: event.type,
    status: "live",
  });
}

function startSupabase() {
  const supabase = createSupabaseBrowserClient();
  let channel = supabase.channel("sumbongai-dispatch");

  for (const table of TABLES) {
    channel = channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table },
      (payload) => {
        const events = eventsFromPostgresChange({
          table: payload.table,
          eventType: payload.eventType,
          new: (payload.new ?? {}) as Record<string, unknown>,
          old: (payload.old ?? {}) as Record<string, unknown>,
        });
        for (const event of events) dispatch(event);
      },
    );
  }

  channel.subscribe((status) => {
    if (status === "SUBSCRIBED") {
      setConnection({ status: "live", transport: "supabase" });
      return;
    }
    if (status === "TIMED_OUT" || status === "CHANNEL_ERROR") {
      setConnection({ status: "reconnecting", transport: "supabase" });
    }
  });

  return () => {
    void supabase.removeChannel(channel);
  };
}

function startSse() {
  if (typeof EventSource === "undefined") return startPoll();

  const source = new EventSource("/api/realtime/stream");
  const onMessage = (message: MessageEvent<string>) => {
    try {
      const event = JSON.parse(message.data) as RealtimeEvent;
      if (event?.id && event.type) dispatch(event);
    } catch {
      // Ignore keep-alive or malformed frames.
    }
  };

  source.onopen = () => {
    setConnection({ status: "live", transport: "sse" });
  };
  source.onerror = () => {
    setConnection({ status: "reconnecting", transport: "sse" });
  };
  source.onmessage = onMessage;
  source.addEventListener("incident:new", onMessage);
  source.addEventListener("incident:update", onMessage);
  source.addEventListener("incident:assigned", onMessage);
  source.addEventListener("announcement:posted", onMessage);
  source.addEventListener("flood:new", onMessage);
  source.addEventListener("flood:update", onMessage);
  source.addEventListener("flood:confirmed", onMessage);
  source.addEventListener("quake:new", onMessage);
  source.addEventListener("quake:alert", onMessage);
  source.addEventListener("quake:felt", onMessage);
  source.addEventListener("quake:damage", onMessage);

  return () => source.close();
}

function startPoll() {
  let after = new Date(0).toISOString();
  let cancelled = false;

  const tick = async () => {
    try {
      const response = await fetch(
        `/api/realtime/events?after=${encodeURIComponent(after)}`,
        { cache: "no-store" },
      );
      if (!response.ok) return;
      const payload = (await response.json()) as { events?: RealtimeEvent[] };
      for (const event of payload.events ?? []) {
        dispatch(event);
        after = event.at;
      }
      setConnection({ status: "live", transport: "poll" });
    } catch {
      if (!cancelled) setConnection({ status: "reconnecting", transport: "poll" });
    }
  };

  void tick();
  const timer = window.setInterval(() => {
    void tick();
  }, 2500);

  return () => {
    cancelled = true;
    window.clearInterval(timer);
  };
}

function startTransport() {
  setConnection({ status: "connecting", transport: "offline" });
  const stopBroadcast = listenRealtimeBroadcast();

  if (isSupabaseConfigured()) {
    const stopSupabase = startSupabase();
    return () => {
      stopSupabase();
      stopBroadcast();
    };
  }

  const stopStream = startSse();
  return () => {
    stopStream();
    stopBroadcast();
  };
}

export function retainRealtimeClient() {
  retainers += 1;
  if (!stopClient) {
    stopClient = startTransport();
  }

  return () => {
    retainers = Math.max(0, retainers - 1);
    if (retainers === 0 && stopClient) {
      stopClient();
      stopClient = null;
      setConnection({
        status: "offline",
        transport: "offline" satisfies RealtimeTransport,
      });
    }
  };
}
