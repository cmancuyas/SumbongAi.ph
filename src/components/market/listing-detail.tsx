"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, MessageCircle, Phone } from "lucide-react";

import { VerifiedSellerBadge } from "@/components/market/verified-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import {
  MARKET_CATEGORY_META,
  MARKET_KIND_META,
  formatMarketPrice,
} from "@/lib/market/constants";
import type { MarketListing } from "@/lib/market/types";
import { formatRelativeTime } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function ListingDetail({ listing }: { listing: MarketListing }) {
  const router = useRouter();
  const { user, configured } = useAuth();
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const images = listing.images.length ? listing.images : [];
  const current = images[index] ?? images[0];
  const mine =
    (user && listing.seller.id === user.id) ||
    (!configured && listing.seller.id === "demo-citizen");

  async function chatSeller() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/market/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing_id: listing.id }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { thread?: { id: string }; error?: string }
        | null;
      if (!response.ok || !payload?.thread) {
        throw new Error(payload?.error ?? "Could not start chat");
      }
      router.push(`/market/chat/${payload.thread.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start chat");
    } finally {
      setBusy(false);
    }
  }

  async function mark(status: "sold" | "closed" | "active") {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/market/listings/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Update failed");
      }
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-6">
      <div className="relative h-56 bg-muted">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt="" className="size-full object-cover" />
        ) : null}
        <Link
          href="/market"
          className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-background/80 text-white backdrop-blur"
        >
          <ArrowLeft className="size-4" />
        </Link>
        {images.length > 1 ? (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                className={`size-2 rounded-full ${i === index ? "bg-white" : "bg-white/40"}`}
                onClick={() => setIndex(i)}
                aria-label={`Photo ${i + 1}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="px-4 pt-5">
        <div className="flex items-center gap-2">
          <Badge variant={listing.kind === "buy" ? "info" : listing.kind === "service" ? "success" : "warning"}>
            {MARKET_KIND_META[listing.kind].label}
          </Badge>
          <Badge variant="outline">{MARKET_CATEGORY_META[listing.category].label}</Badge>
          {listing.status !== "active" ? (
            <Badge variant="danger">{listing.status}</Badge>
          ) : null}
        </div>
        <h1 className="mt-3 text-[26px] leading-tight font-bold">{listing.title}</h1>
        <p className="mt-2 text-xl font-bold text-primary">
          {listing.price_cents === 0 ? "Free" : formatMarketPrice(listing.price_cents)}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4" />
          {listing.location} · {formatRelativeTime(listing.created_at)}
        </p>

        <section className="mt-5 rounded-[20px] border border-white/6 bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-sm font-bold text-primary">
              {listing.seller.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-white">{listing.seller.name}</p>
                <VerifiedSellerBadge verified={listing.seller.verified} />
              </div>
              <p className="text-xs text-muted-foreground">{listing.seller.location}</p>
            </div>
            {listing.seller.mobile ? (
              <a href={`tel:${listing.seller.mobile.replace(/\s+/g, "")}`} className="text-primary">
                <Phone className="size-5" />
              </a>
            ) : null}
          </div>
        </section>

        <p className="mt-5 text-sm leading-6 text-muted-foreground">{listing.description}</p>

        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

        {mine ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button
              variant="success"
              disabled={busy || listing.status === "sold"}
              onClick={() => void mark("sold")}
            >
              Mark sold
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => void mark(listing.status === "closed" ? "active" : "closed")}
            >
              {listing.status === "closed" ? "Reopen" : "Close listing"}
            </Button>
          </div>
        ) : (
          <Button
            className="mt-5 h-12 w-full"
            disabled={busy || listing.status !== "active" || (isSupabaseConfigured() && !user)}
            onClick={() => void chatSeller()}
          >
            <MessageCircle className="size-4" />
            Chat seller
          </Button>
        )}
      </div>
    </div>
  );
}

export function ListingDetailSkeleton() {
  return (
    <div className="px-4 pt-6">
      <Skeleton className="h-56 w-full rounded-[20px]" />
      <Skeleton className="mt-5 h-8 w-2/3" />
      <Skeleton className="mt-3 h-24 w-full rounded-[20px]" />
    </div>
  );
}
