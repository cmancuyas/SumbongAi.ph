"use client";

import { useEffect, type ReactNode } from "react";

import { retainRealtimeClient } from "@/lib/realtime/client";

export function RealtimeProvider({ children }: { children: ReactNode }) {
  useEffect(() => retainRealtimeClient(), []);
  return children;
}
