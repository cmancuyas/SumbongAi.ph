export const MARKET_KINDS = ["buy", "sell", "service"] as const;
export type MarketKind = (typeof MARKET_KINDS)[number];

export const MARKET_CATEGORIES = [
  "electronics",
  "vehicles",
  "properties",
  "services",
  "pets",
] as const;
export type MarketCategory = (typeof MARKET_CATEGORIES)[number];

export const MARKET_STATUSES = ["active", "sold", "closed"] as const;
export type MarketListingStatus = (typeof MARKET_STATUSES)[number];

export type MarketSeller = {
  id: string;
  name: string;
  verified: boolean;
  avatar_url: string | null;
  mobile: string | null;
  location: string;
};

export type MarketActor = {
  id: string;
  name: string;
  verified: boolean;
  location: string;
};

export type MarketListing = {
  id: string;
  kind: MarketKind;
  category: MarketCategory;
  title: string;
  description: string;
  price_cents: number | null;
  location: string;
  images: string[];
  status: MarketListingStatus;
  seller: MarketSeller;
  created_at: string;
  updated_at: string;
};

export type CreateListingInput = {
  kind: MarketKind;
  category: MarketCategory;
  title: string;
  description: string;
  price_cents: number | null;
  location: string;
  images: string[];
};

export type MarketMessage = {
  id: string;
  thread_id: string;
  sender_id: string;
  sender_name: string;
  body: string;
  created_at: string;
};

export type MarketThread = {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_image: string | null;
  buyer_id: string;
  buyer_name: string;
  seller_id: string;
  seller_name: string;
  seller_verified: boolean;
  peer_name: string;
  peer_verified: boolean;
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
};

export type MarketThreadDetail = MarketThread & {
  listing: MarketListing;
  messages: MarketMessage[];
};

export function isMarketKind(value: string): value is MarketKind {
  return (MARKET_KINDS as readonly string[]).includes(value);
}

export function isMarketCategory(value: string): value is MarketCategory {
  return (MARKET_CATEGORIES as readonly string[]).includes(value);
}

export function isMarketStatus(value: string): value is MarketListingStatus {
  return (MARKET_STATUSES as readonly string[]).includes(value);
}
