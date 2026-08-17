import { TYPE_META } from "@/lib/data";
import type { Incident } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DarkMap({
  incidents,
  selectedId,
  onSelect,
  showUser = true,
  className,
}: {
  incidents: Incident[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  showUser?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#071018]",
        className,
      )}
    >
      <svg viewBox="0 0 400 640" className="absolute inset-0 size-full">
        <rect width="400" height="640" fill="#071018" />
        <path
          d="M0 430 C80 400 140 470 220 450 C300 430 340 500 400 470 L400 640 L0 640 Z"
          fill="#0a2433"
        />
        <path
          d="M20 80 L380 80 M20 160 L380 160 M20 240 L380 240 M20 320 L380 320 M20 400 L380 400 M20 480 L380 480 M20 560 L380 560"
          stroke="#1b2a36"
          strokeWidth="10"
        />
        <path
          d="M70 20 L70 620 M150 20 L150 620 M230 20 L230 620 M310 20 L310 620"
          stroke="#1b2a36"
          strokeWidth="10"
        />
        <path
          d="M0 210 H400 M0 390 H400"
          stroke="#2b3d4c"
          strokeWidth="6"
        />
        <path
          d="M190 0 V640"
          stroke="#334858"
          strokeWidth="8"
        />
        <rect x="40" y="100" width="70" height="44" rx="6" fill="#101820" />
        <rect x="250" y="180" width="90" height="52" rx="6" fill="#101820" />
        <rect x="86" y="280" width="78" height="60" rx="6" fill="#101820" />
        <rect x="268" y="340" width="64" height="48" rx="6" fill="#101820" />
        <rect x="48" y="500" width="110" height="46" rx="6" fill="#101820" />
      </svg>

      {showUser ? (
        <div className="absolute top-[52%] left-[46%] z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-flood shadow-[0_0_0_8px_rgb(0_122_255_/_22%)]" />
      ) : null}

      {incidents.map((incident) => {
        const selected = incident.id === selectedId;
        const color = TYPE_META[incident.type].color;

        return (
          <button
            key={incident.id}
            type="button"
            onClick={() => onSelect?.(incident.id)}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${incident.mapPosition.x}%`,
              top: `${incident.mapPosition.y}%`,
            }}
            aria-label={incident.title}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full border-2 border-white/80 text-lg",
                selected && "size-11",
              )}
              style={{
                backgroundColor: color,
                boxShadow: `0 0 0 8px ${color}33, 0 8px 20px ${color}55`,
              }}
            >
              {TYPE_META[incident.type].chip}
            </span>
          </button>
        );
      })}
    </div>
  );
}
