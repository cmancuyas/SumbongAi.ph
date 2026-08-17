import type { MarketCategory, MarketKind } from "@/lib/market/types";

export { MARKET_CATEGORIES, MARKET_KINDS } from "@/lib/market/types";

export const MARKET_KIND_META: Record<
  MarketKind,
  { label: string; detail: string }
> = {
  buy: { label: "Buy", detail: "Wanted posts from neighbors" },
  sell: { label: "Sell", detail: "Items listed for sale" },
  service: { label: "Services", detail: "Local skills and errands" },
};

export const MARKET_CATEGORY_META: Record<
  MarketCategory,
  { label: string; color: string }
> = {
  electronics: { label: "Electronics", color: "#2563EB" },
  vehicles: { label: "Vehicles", color: "#F59E0B" },
  properties: { label: "Properties", color: "#22C55E" },
  services: { label: "Services", color: "#6366F1" },
  pets: { label: "Pets", color: "#EF4444" },
};

export const MARKET_LOCATIONS = [
  "All Calamba",
  "Brgy. 1",
  "Bucal",
  "Canlubang",
  "Crossing",
  "Parian",
  "Real",
  "Banlic",
] as const;

export function formatMarketPrice(cents: number | null) {
  if (cents == null) return "Negotiable";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function categoryPlaceholder(category: MarketCategory, label: string) {
  const { color } = MARKET_CATEGORY_META[category];
  const safe = label.replace(/[<>&]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520"><rect width="800" height="520" fill="${color}"/><rect x="36" y="36" width="728" height="448" rx="36" fill="rgba(15,23,42,0.22)"/><text x="400" y="270" text-anchor="middle" fill="white" font-size="34" font-family="Inter,Arial,sans-serif" font-weight="700">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
