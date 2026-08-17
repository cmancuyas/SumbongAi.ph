import type { RealtimeEvent } from "@/lib/realtime/types";

const CHANNEL = "sumbongai-realtime";
const seen = new Set<string>();
const MAX_SEEN = 400;

type Listener = (event: RealtimeEvent) => void;

const listeners = new Set<Listener>();

function remember(id: string) {
  seen.add(id);
  if (seen.size > MAX_SEEN) {
    const first = seen.values().next().value;
    if (first) seen.delete(first);
  }
}

export function emitRealtimeEvent(event: RealtimeEvent, relay = true) {
  if (seen.has(event.id)) return;
  remember(event.id);
  for (const listener of listeners) listener(event);
  if (relay && typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(CHANNEL);
      channel.postMessage(event);
      channel.close();
    } catch {
      // Private mode or unsupported browsers can skip multi-tab relay.
    }
  }
}

export function subscribeRealtimeBus(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function listenRealtimeBroadcast() {
  if (typeof BroadcastChannel === "undefined") return () => undefined;

  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = (message: MessageEvent<RealtimeEvent>) => {
    if (message.data?.id && message.data.type) {
      emitRealtimeEvent(message.data, false);
    }
  };
  return () => channel.close();
}
