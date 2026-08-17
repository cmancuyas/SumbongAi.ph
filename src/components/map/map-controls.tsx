"use client";

import type { ReactNode } from "react";
import { LocateFixed, Minus, Plus } from "lucide-react";

export function MapControls({
  onZoomIn,
  onZoomOut,
  onLocate,
  onFit,
}: {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  onFit: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <ControlButton label="Zoom in" onClick={onZoomIn}>
        <Plus className="size-4" />
      </ControlButton>
      <ControlButton label="Zoom out" onClick={onZoomOut}>
        <Minus className="size-4" />
      </ControlButton>
      <ControlButton label="My location" onClick={onLocate}>
        <LocateFixed className="size-4" />
      </ControlButton>
      <button
        type="button"
        aria-label="Fit all pins"
        onClick={onFit}
        className="rounded-xl border border-border bg-surface/90 px-2 py-2 text-[10px] font-bold tracking-wide text-foreground uppercase backdrop-blur"
      >
        Fit
      </button>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface/90 text-foreground backdrop-blur"
    >
      {children}
    </button>
  );
}
