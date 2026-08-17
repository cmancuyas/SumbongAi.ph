import type { RealtimeEvent } from "@/lib/realtime/types";

const MAX_EVENTS = 100;

type Listener = (event: RealtimeEvent) => void;

type RealtimeLog = {
  events: RealtimeEvent[];
  listeners: Set<Listener>;
};

const globalForRealtime = globalThis as typeof globalThis & {
  __sumbongRealtime?: RealtimeLog;
};

function log(): RealtimeLog {
  if (!globalForRealtime.__sumbongRealtime) {
    globalForRealtime.__sumbongRealtime = {
      events: [],
      listeners: new Set(),
    };
  }
  return globalForRealtime.__sumbongRealtime;
}

export function appendRealtimeEvent(event: RealtimeEvent) {
  const state = log();
  state.events = [...state.events, event].slice(-MAX_EVENTS);
  for (const listener of state.listeners) listener(event);
}

export function listRealtimeEvents(after?: string | null) {
  const rows = log().events;
  if (!after) return rows;
  return rows.filter((event) => event.at > after);
}

export function subscribeRealtimeLog(listener: Listener) {
  const state = log();
  state.listeners.add(listener);
  return () => {
    state.listeners.delete(listener);
  };
}
