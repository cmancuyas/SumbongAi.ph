import { categoryPlaceholder } from "@/lib/market/constants";
import type {
  CreateListingInput,
  MarketActor,
  MarketListing,
  MarketMessage,
  MarketSeller,
  MarketThread,
  MarketThreadDetail,
} from "@/lib/market/types";
import { DEMO_ACTOR } from "@/lib/sos/store";

type MediaRow = { mime: string; bytes: Uint8Array };

type MarketStore = {
  seeded: boolean;
  listings: Map<string, MarketListing>;
  threads: Map<string, MarketThread>;
  messages: Map<string, MarketMessage[]>;
  media: Map<string, MediaRow>;
};

const globalForMarket = globalThis as typeof globalThis & {
  __sumbongMarket?: MarketStore;
};

function store(): MarketStore {
  if (!globalForMarket.__sumbongMarket) {
    globalForMarket.__sumbongMarket = {
      seeded: false,
      listings: new Map(),
      threads: new Map(),
      messages: new Map(),
      media: new Map(),
    };
  }
  return globalForMarket.__sumbongMarket;
}

export const DEMO_MARKET_ACTOR: MarketActor = {
  id: DEMO_ACTOR.id,
  name: DEMO_ACTOR.name,
  verified: false,
  location: "Brgy. 1, Calamba",
};

const SELLERS: Record<string, MarketSeller> = {
  "reporter-maria": {
    id: "reporter-maria",
    name: "Maria Santos",
    verified: true,
    avatar_url: null,
    mobile: "+63 917 555 0101",
    location: "Brgy. 1",
  },
  "reporter-ren": {
    id: "reporter-ren",
    name: "Kuya Ren",
    verified: true,
    avatar_url: null,
    mobile: "+63 918 222 4411",
    location: "Bucal",
  },
  "reporter-liza": {
    id: "reporter-liza",
    name: "Ate Liza",
    verified: false,
    avatar_url: null,
    mobile: "+63 919 880 2200",
    location: "Parian",
  },
  "reporter-jun": {
    id: "reporter-jun",
    name: "Jun Dela Cruz",
    verified: true,
    avatar_url: null,
    mobile: "+63 916 104 7788",
    location: "Canlubang",
  },
  "demo-responder-4": {
    id: "demo-responder-4",
    name: "EMS Unit 2",
    verified: true,
    avatar_url: null,
    mobile: "+63 49 545 0004",
    location: "Parian",
  },
};

function nowIso() {
  return new Date().toISOString();
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export function seedMarketplace() {
  if (store().seeded) return;
  store().seeded = true;

  const seed: Omit<MarketListing, "updated_at">[] = [
    {
      id: "mkt-laptop",
      kind: "sell",
      category: "electronics",
      title: "Lenovo IdeaPad 15, barely used",
      description:
        "Ryzen 5, 16GB RAM, 512GB SSD. Bought for school, selling because I shifted to a desktop. Charger and sleeve included. Meet-up at SM Calamba.",
      price_cents: 1850000,
      location: "Crossing",
      images: [categoryPlaceholder("electronics", "IdeaPad 15")],
      status: "active",
      seller: SELLERS["reporter-maria"],
      created_at: hoursAgo(4),
    },
    {
      id: "mkt-phone",
      kind: "buy",
      category: "electronics",
      title: "Looking for a used Android (budget 8k)",
      description:
        "Need a spare phone for my mother in Brgy. 1. Prefer Samsung or Xiaomi, good battery, no iCloud lock.",
      price_cents: 800000,
      location: "Brgy. 1",
      images: [categoryPlaceholder("electronics", "Wanted: Phone")],
      status: "active",
      seller: SELLERS["reporter-liza"],
      created_at: hoursAgo(6),
    },
    {
      id: "mkt-motor",
      kind: "sell",
      category: "vehicles",
      title: "Mio Sporty 2018, well kept",
      description:
        "Registered until 2027. Daily workhorse, no issues. Helmet and rain cover included. Test ride around Canlubang.",
      price_cents: 2800000,
      location: "Canlubang",
      images: [categoryPlaceholder("vehicles", "Mio Sporty")],
      status: "active",
      seller: SELLERS["reporter-jun"],
      created_at: hoursAgo(9),
    },
    {
      id: "mkt-tricycle",
      kind: "buy",
      category: "vehicles",
      title: "Need a sidecar for barangay patrol",
      description:
        "Barangay-friendly sidecar, preferably with roof. Can pick up within Calamba this week.",
      price_cents: null,
      location: "Banlic",
      images: [categoryPlaceholder("vehicles", "Wanted: Sidecar")],
      status: "active",
      seller: SELLERS["reporter-ren"],
      created_at: hoursAgo(12),
    },
    {
      id: "mkt-room",
      kind: "sell",
      category: "properties",
      title: "Studio room near Crossing",
      description:
        "Furnished studio, own CR, Wi-Fi. Walking distance to jeepney bay. 1 month advance, 1 month deposit.",
      price_cents: 550000,
      location: "Crossing",
      images: [categoryPlaceholder("properties", "Studio room")],
      status: "active",
      seller: SELLERS["reporter-maria"],
      created_at: hoursAgo(18),
    },
    {
      id: "mkt-lot",
      kind: "buy",
      category: "properties",
      title: "Looking for a small lot in Bucal",
      description:
        "100–150 sqm, flood-safe if possible. Serious buyer, can visit this weekend.",
      price_cents: null,
      location: "Bucal",
      images: [categoryPlaceholder("properties", "Wanted: Lot")],
      status: "active",
      seller: SELLERS["reporter-jun"],
      created_at: hoursAgo(22),
    },
    {
      id: "mkt-wiring",
      kind: "service",
      category: "services",
      title: "Home electrical repair",
      description:
        "Licensed electrician. Breakers, outlets, flood-damaged wiring. Same-day for Brgy. 1, Bucal, Parian.",
      price_cents: 50000,
      location: "Parian",
      images: [categoryPlaceholder("services", "Electrical repair")],
      status: "active",
      seller: SELLERS["reporter-ren"],
      created_at: hoursAgo(3),
    },
    {
      id: "mkt-laundry",
      kind: "service",
      category: "services",
      title: "Wash & fold, pickup in Brgy. 1",
      description:
        "Same-day laundry if dropped before 10 AM. Detergent included. GCash accepted.",
      price_cents: 3500,
      location: "Brgy. 1",
      images: [categoryPlaceholder("services", "Wash & fold")],
      status: "active",
      seller: SELLERS["reporter-liza"],
      created_at: hoursAgo(8),
    },
    {
      id: "mkt-ems-firstaid",
      kind: "service",
      category: "services",
      title: "First-aid orientation for households",
      description:
        "30-minute home briefing: bleeding control, recovery position, when to call SOS. Offered by EMS Unit 2 after duty hours.",
      price_cents: 0,
      location: "Parian",
      images: [categoryPlaceholder("services", "First aid")],
      status: "active",
      seller: SELLERS["demo-responder-4"],
      created_at: hoursAgo(14),
    },
    {
      id: "mkt-aspin",
      kind: "sell",
      category: "pets",
      title: "Aspin puppies, 8 weeks",
      description:
        "Dewormed, playful, used to kids. Prefer forever homes in Calamba. Meet at Real covered court.",
      price_cents: 0,
      location: "Real",
      images: [categoryPlaceholder("pets", "Aspin puppies")],
      status: "active",
      seller: SELLERS["reporter-ren"],
      created_at: hoursAgo(2),
    },
    {
      id: "mkt-groom",
      kind: "service",
      category: "pets",
      title: "Mobile pet grooming",
      description:
        "Bath, nail trim, ear clean. I come to your gate. Available Bucal to Canlubang.",
      price_cents: 45000,
      location: "Bucal",
      images: [categoryPlaceholder("pets", "Pet grooming")],
      status: "active",
      seller: SELLERS["reporter-liza"],
      created_at: hoursAgo(11),
    },
    {
      id: "mkt-fan",
      kind: "sell",
      category: "electronics",
      title: "Stand fan, 16 inch",
      description: "Works well, slight rattle. Pickup only after 6 PM.",
      price_cents: 45000,
      location: "Banlic",
      images: [categoryPlaceholder("electronics", "Stand fan")],
      status: "sold",
      seller: SELLERS["reporter-jun"],
      created_at: hoursAgo(30),
    },
  ];

  for (const row of seed) {
    const listing: MarketListing = {
      ...row,
      seller: row.seller,
      updated_at: row.created_at,
    };
    store().listings.set(listing.id, listing);
  }

  const threadId = "thread-laptop";
  store().threads.set(threadId, {
    id: threadId,
    listing_id: "mkt-laptop",
    listing_title: "Lenovo IdeaPad 15, barely used",
    listing_image: categoryPlaceholder("electronics", "IdeaPad 15"),
    buyer_id: DEMO_MARKET_ACTOR.id,
    buyer_name: DEMO_MARKET_ACTOR.name,
    seller_id: "reporter-maria",
    seller_name: "Maria Santos",
    seller_verified: true,
    peer_name: "Maria Santos",
    peer_verified: true,
    last_message: "Pwede po ba meet sa SM Calamba later?",
    last_message_at: hoursAgo(1),
    created_at: hoursAgo(2),
  });
  store().messages.set(threadId, [
    {
      id: "msg-1",
      thread_id: threadId,
      sender_id: DEMO_MARKET_ACTOR.id,
      sender_name: DEMO_MARKET_ACTOR.name,
      body: "Hi Ate Maria, available pa po ba yung IdeaPad?",
      created_at: hoursAgo(2),
    },
    {
      id: "msg-2",
      thread_id: threadId,
      sender_id: "reporter-maria",
      sender_name: "Maria Santos",
      body: "Yes po. May charger and sleeve. Meet-up sa SM Calamba okay.",
      created_at: hoursAgo(1.5),
    },
    {
      id: "msg-3",
      thread_id: threadId,
      sender_id: DEMO_MARKET_ACTOR.id,
      sender_name: DEMO_MARKET_ACTOR.name,
      body: "Pwede po ba meet sa SM Calamba later?",
      created_at: hoursAgo(1),
    },
  ]);
}

export function memoryListListings() {
  seedMarketplace();
  return [...store().listings.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryGetListing(id: string) {
  seedMarketplace();
  return store().listings.get(id) ?? null;
}

export function memoryCreateListing(input: CreateListingInput, actor: MarketActor) {
  seedMarketplace();
  const now = nowIso();
  const listing: MarketListing = {
    id: crypto.randomUUID(),
    kind: input.kind,
    category: input.category,
    title: input.title,
    description: input.description,
    price_cents: input.price_cents,
    location: input.location,
    images:
      input.images.length > 0
        ? input.images
        : [categoryPlaceholder(input.category, input.title)],
    status: "active",
    seller: {
      id: actor.id,
      name: actor.name,
      verified: actor.verified,
      avatar_url: null,
      mobile: null,
      location: actor.location,
    },
    created_at: now,
    updated_at: now,
  };
  store().listings.set(listing.id, listing);
  return listing;
}

export function memoryUpdateListing(
  id: string,
  actorId: string,
  patch: Partial<Pick<MarketListing, "status" | "title" | "price_cents">>,
) {
  const current = memoryGetListing(id);
  if (!current) return null;
  if (current.seller.id !== actorId) return current;
  const next = { ...current, ...patch, id: current.id, updated_at: nowIso() };
  store().listings.set(id, next);
  return next;
}

export function memoryListThreads(actorId: string) {
  seedMarketplace();
  return [...store().threads.values()]
    .filter((row) => row.buyer_id === actorId || row.seller_id === actorId)
    .map((row) => withPeer(row, actorId))
    .sort(
      (a, b) =>
        +new Date(b.last_message_at ?? b.created_at) -
        +new Date(a.last_message_at ?? a.created_at),
    );
}

export function memoryGetThread(id: string, actorId: string): MarketThreadDetail | null {
  seedMarketplace();
  const thread = store().threads.get(id);
  if (!thread) return null;
  if (thread.buyer_id !== actorId && thread.seller_id !== actorId) return null;
  const listing = memoryGetListing(thread.listing_id);
  if (!listing) return null;
  return {
    ...withPeer(thread, actorId),
    listing,
    messages: store().messages.get(id) ?? [],
  };
}

export function memoryOpenThread(listingId: string, actor: MarketActor) {
  seedMarketplace();
  const listing = memoryGetListing(listingId);
  if (!listing) return null;
  if (listing.seller.id === actor.id) {
    throw new Error("You cannot chat with yourself");
  }

  const existing = [...store().threads.values()].find(
    (row) => row.listing_id === listingId && row.buyer_id === actor.id,
  );
  if (existing) return memoryGetThread(existing.id, actor.id);

  const now = nowIso();
  const thread: MarketThread = {
    id: crypto.randomUUID(),
    listing_id: listing.id,
    listing_title: listing.title,
    listing_image: listing.images[0] ?? null,
    buyer_id: actor.id,
    buyer_name: actor.name,
    seller_id: listing.seller.id,
    seller_name: listing.seller.name,
    seller_verified: listing.seller.verified,
    peer_name: listing.seller.name,
    peer_verified: listing.seller.verified,
    last_message: null,
    last_message_at: null,
    created_at: now,
  };
  store().threads.set(thread.id, thread);
  store().messages.set(thread.id, []);
  return memoryGetThread(thread.id, actor.id);
}

export function memorySendMessage(threadId: string, actor: MarketActor, body: string) {
  const detail = memoryGetThread(threadId, actor.id);
  if (!detail) return null;
  const message: MarketMessage = {
    id: crypto.randomUUID(),
    thread_id: threadId,
    sender_id: actor.id,
    sender_name: actor.name,
    body,
    created_at: nowIso(),
  };
  store().messages.set(threadId, [...detail.messages, message]);
  store().threads.set(threadId, {
    ...store().threads.get(threadId)!,
    last_message: body,
    last_message_at: message.created_at,
  });
  return memoryGetThread(threadId, actor.id);
}

export function memorySaveMedia(mime: string, bytes: Uint8Array) {
  const id = crypto.randomUUID();
  store().media.set(id, { mime, bytes });
  return `/api/market/media/${id}`;
}

export function memoryGetMedia(id: string) {
  return store().media.get(id) ?? null;
}

function withPeer(thread: MarketThread, actorId: string): MarketThread {
  const asBuyer = thread.buyer_id === actorId;
  return {
    ...thread,
    peer_name: asBuyer ? thread.seller_name : thread.buyer_name,
    peer_verified: asBuyer ? thread.seller_verified : false,
  };
}
