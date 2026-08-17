import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import {
  DEMO_MARKET_ACTOR,
  memoryCreateListing,
  memoryGetListing,
  memoryGetMedia,
  memoryGetThread,
  memoryListListings,
  memoryListThreads,
  memoryOpenThread,
  memorySaveMedia,
  memorySendMessage,
  memoryUpdateListing,
  seedMarketplace,
} from "@/lib/market/store";
import type {
  CreateListingInput,
  MarketActor,
  MarketListing,
  MarketSeller,
  MarketThreadDetail,
} from "@/lib/market/types";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getMarketActor(): Promise<MarketActor | null> {
  const user = await getSessionUser();
  if (user) {
    const profile = await getCurrentProfile();
    return {
      id: user.id,
      name: profile?.full_name || user.email || "Citizen",
      verified: Boolean(profile?.seller_verified),
      location: profile?.location || "Calamba City",
    };
  }

  if (isDemoMode()) {
    return DEMO_MARKET_ACTOR;
  }

  return null;
}

export async function listListings(): Promise<MarketListing[]> {
  if (!isSupabaseConfigured()) return memoryListListings();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("market_listings")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const rows = data ?? [];
  const sellers = await loadSellers(rows.map((row) => row.seller_id));
  return rows.map((row) => mapListing(row, sellers.get(row.seller_id)));
}

export async function getListing(id: string): Promise<MarketListing | null> {
  if (!isSupabaseConfigured()) return memoryGetListing(id);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("market_listings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const sellers = await loadSellers([data.seller_id]);
  return mapListing(data, sellers.get(data.seller_id));
}

export async function createListing(input: CreateListingInput, actor: MarketActor) {
  const title = input.title.trim();
  const description = input.description.trim();
  if (!title) throw new Error("Title is required");
  if (!description) throw new Error("Description is required");

  if (!isSupabaseConfigured()) {
    return memoryCreateListing({ ...input, title, description }, actor);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("market_listings")
    .insert({
      seller_id: actor.id,
      kind: input.kind,
      category: input.category,
      title,
      description,
      price_cents: input.price_cents,
      location: input.location,
      images: input.images,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not create listing");
  return mapListing(data, {
    id: actor.id,
    name: actor.name,
    verified: actor.verified,
    avatar_url: null,
    mobile: null,
    location: actor.location,
  });
}

export async function updateListingStatus(
  id: string,
  status: MarketListing["status"],
  actor: MarketActor,
) {
  if (!isSupabaseConfigured()) {
    const row = memoryUpdateListing(id, actor.id, { status });
    if (!row) throw new Error("Listing not found");
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("market_listings")
    .update({ status })
    .eq("id", id)
    .eq("seller_id", actor.id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Listing not found");
  const sellers = await loadSellers([data.seller_id]);
  return mapListing(data, sellers.get(data.seller_id));
}

export async function listThreads(actor: MarketActor) {
  if (!isSupabaseConfigured()) return memoryListThreads(actor.id);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("market_threads")
    .select("*")
    .or(`buyer_id.eq.${actor.id},seller_id.eq.${actor.id}`)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const rows = data ?? [];
  const listingIds = [...new Set(rows.map((row) => row.listing_id))];
  const userIds = [
    ...new Set(rows.flatMap((row) => [row.buyer_id, row.seller_id])),
  ];
  const [listings, sellers] = await Promise.all([
    loadListingsById(listingIds),
    loadSellers(userIds),
  ]);

  return rows.map((row) => {
    const listing = listings.get(row.listing_id);
    const seller = sellers.get(row.seller_id);
    const buyer = sellers.get(row.buyer_id);
    const asBuyer = row.buyer_id === actor.id;
    return {
      id: row.id,
      listing_id: row.listing_id,
      listing_title: listing?.title ?? "Listing",
      listing_image: listing?.images[0] ?? null,
      buyer_id: row.buyer_id,
      buyer_name: buyer?.name ?? "Buyer",
      seller_id: row.seller_id,
      seller_name: seller?.name ?? "Seller",
      seller_verified: seller?.verified ?? false,
      peer_name: asBuyer ? seller?.name ?? "Seller" : buyer?.name ?? "Buyer",
      peer_verified: asBuyer ? Boolean(seller?.verified) : Boolean(buyer?.verified),
      last_message: row.last_message,
      last_message_at: row.last_message_at,
      created_at: row.created_at,
    };
  });
}

export async function getThread(
  id: string,
  actor: MarketActor,
): Promise<MarketThreadDetail | null> {
  if (!isSupabaseConfigured()) return memoryGetThread(id, actor.id);

  const supabase = await createSupabaseServerClient();
  const { data: thread, error } = await supabase
    .from("market_threads")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!thread) return null;
  if (thread.buyer_id !== actor.id && thread.seller_id !== actor.id) return null;

  const listing = await getListing(thread.listing_id);
  if (!listing) return null;

  const { data: messages } = await supabase
    .from("market_messages")
    .select("*")
    .eq("thread_id", id)
    .order("created_at", { ascending: true });

  const names = new Map([
    [listing.seller.id, listing.seller.name],
    [thread.buyer_id, thread.buyer_id === actor.id ? actor.name : "Buyer"],
  ]);
  if (thread.buyer_id === actor.id) names.set(actor.id, actor.name);
  if (thread.seller_id === actor.id) names.set(actor.id, actor.name);

  const threads = await listThreads(actor);
  const summary = threads.find((row) => row.id === id);
  if (!summary) return null;

  return {
    ...summary,
    listing,
    messages: (messages ?? []).map((row) => ({
      id: row.id,
      thread_id: row.thread_id,
      sender_id: row.sender_id,
      sender_name: names.get(row.sender_id) ?? "Neighbor",
      body: row.body,
      created_at: row.created_at,
    })),
  };
}

export async function openThread(listingId: string, actor: MarketActor) {
  if (!isSupabaseConfigured()) {
    return memoryOpenThread(listingId, actor);
  }

  const listing = await getListing(listingId);
  if (!listing) throw new Error("Listing not found");
  if (listing.seller.id === actor.id) {
    throw new Error("You cannot chat with yourself");
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("market_threads")
    .select("*")
    .eq("listing_id", listingId)
    .eq("buyer_id", actor.id)
    .maybeSingle();

  if (existing) return getThread(existing.id, actor);

  const { data, error } = await supabase
    .from("market_threads")
    .insert({
      listing_id: listingId,
      buyer_id: actor.id,
      seller_id: listing.seller.id,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not start chat");
  return getThread(data.id, actor);
}

export async function sendMessage(threadId: string, actor: MarketActor, body: string) {
  const text = body.trim();
  if (!text) throw new Error("Message cannot be empty");

  if (!isSupabaseConfigured()) {
    const row = memorySendMessage(threadId, actor, text);
    if (!row) throw new Error("Chat not found");
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("market_messages").insert({
    thread_id: threadId,
    sender_id: actor.id,
    body: text,
  });
  if (error) throw new Error(error.message);

  await supabase
    .from("market_threads")
    .update({ last_message: text, last_message_at: new Date().toISOString() })
    .eq("id", threadId);

  const detail = await getThread(threadId, actor);
  if (!detail) throw new Error("Chat not found");
  return detail;
}

export async function saveUpload(file: File) {
  const mime = file.type || "image/jpeg";
  if (!mime.startsWith("image/")) {
    throw new Error("Only images can be uploaded");
  }
  if (file.size > 2_500_000) {
    throw new Error("Image must be under 2.5 MB");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (!isSupabaseConfigured()) {
    return { url: memorySaveMedia(mime, bytes) };
  }

  const supabase = await createSupabaseServerClient();
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  const path = `${user.id}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage.from("marketplace").upload(path, bytes, {
    contentType: mime,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("marketplace").getPublicUrl(path);
  return { url: data.publicUrl };
}

export function getMedia(id: string) {
  seedMarketplace();
  return memoryGetMedia(id);
}

type ListingRow = {
  id: string;
  seller_id: string;
  kind: MarketListing["kind"];
  category: MarketListing["category"];
  title: string;
  description: string;
  price_cents: number | null;
  location: string;
  images: string[];
  status: MarketListing["status"];
  created_at: string;
  updated_at: string;
};

async function loadSellers(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  const map = new Map<string, MarketSeller>();
  if (!unique.length || !isSupabaseConfigured()) return map;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, mobile_number, location, avatar_url, seller_verified")
    .in("id", unique);

  for (const row of data ?? []) {
    map.set(row.id, {
      id: row.id,
      name: row.full_name || "Citizen",
      verified: Boolean(row.seller_verified),
      avatar_url: row.avatar_url,
      mobile: row.mobile_number,
      location: row.location,
    });
  }
  return map;
}

async function loadListingsById(ids: string[]) {
  const map = new Map<string, ListingRow>();
  if (!ids.length) return map;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("market_listings").select("*").in("id", ids);
  for (const row of data ?? []) map.set(row.id, row);
  return map;
}

function mapListing(row: ListingRow, seller?: MarketSeller): MarketListing {
  return {
    id: row.id,
    kind: row.kind,
    category: row.category,
    title: row.title,
    description: row.description,
    price_cents: row.price_cents,
    location: row.location,
    images: row.images ?? [],
    status: row.status,
    seller: seller ?? {
      id: row.seller_id,
      name: "Citizen seller",
      verified: false,
      avatar_url: null,
      mobile: null,
      location: row.location,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
