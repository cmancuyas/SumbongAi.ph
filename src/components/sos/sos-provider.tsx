"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { SosIncidentDetail, SosType } from "@/lib/sos/types";

const STORAGE_KEY = "sumbongai.sos.activeId";

type SosContextValue = {
  activeId: string | null;
  lastType: SosType | null;
  setActiveIncident: (incident: SosIncidentDetail | null) => void;
  setLastType: (type: SosType | null) => void;
};

const SosContext = createContext<SosContextValue | undefined>(undefined);

function readStoredId() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(STORAGE_KEY);
}

export function SosProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lastType, setLastType] = useState<SosType | null>(null);

  useEffect(() => {
    setActiveId(readStoredId());
  }, []);

  const setActiveIncident = useCallback((incident: SosIncidentDetail | null) => {
    const id = incident?.id ?? null;
    setActiveId(id);
    if (typeof window !== "undefined") {
      if (id) window.sessionStorage.setItem(STORAGE_KEY, id);
      else window.sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo(
    () => ({ activeId, lastType, setActiveIncident, setLastType }),
    [activeId, lastType, setActiveIncident],
  );

  return <SosContext.Provider value={value}>{children}</SosContext.Provider>;
}

export function useSosContext() {
  const context = useContext(SosContext);
  if (!context) {
    throw new Error("useSos must be used within SosProvider");
  }
  return context;
}
