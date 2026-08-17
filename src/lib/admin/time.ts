const MANILA = "Asia/Manila";

export function manilaDateKey(iso: string | Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: MANILA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function startOfManilaDay(iso: string | Date = new Date()) {
  return new Date(`${manilaDateKey(iso)}T00:00:00+08:00`);
}

export function manilaOffset(days: number, hour = 9, minute = 0) {
  const midnight = new Date(`${manilaDateKey()}T00:00:00+08:00`).getTime();
  return new Date(
    midnight + days * 86_400_000 + hour * 3_600_000 + minute * 60_000,
  ).toISOString();
}

export function formatMinutes(value: number | null) {
  if (value == null || Number.isNaN(value)) return "—";
  if (value < 1) return "<1 min";
  if (value < 60) return `${Math.round(value)} min`;
  const hours = Math.floor(value / 60);
  const minutes = Math.round(value % 60);
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

export function lastNDateKeys(days: number) {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    keys.push(manilaDateKey(manilaOffset(-i)));
  }
  return keys;
}

export function trendLabel(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00+08:00`);
  return date.toLocaleDateString("en-PH", { weekday: "short" });
}
