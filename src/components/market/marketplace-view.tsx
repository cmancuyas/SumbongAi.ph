"use client";

import Link from "next/link";
import { MessageCircle, Plus, Store } from "lucide-react";

import { ListingCard } from "@/components/market/listing-card";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarketplace } from "@/hooks/use-marketplace";
import {
  MARKET_CATEGORIES,
  MARKET_CATEGORY_META,
  MARKET_KIND_META,
  MARKET_KINDS,
  MARKET_LOCATIONS,
} from "@/lib/market/constants";
import { cn } from "@/lib/utils";

export function MarketplaceView() {
  const market = useMarketplace();

  return (
    <div className="px-4 pt-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-kicker">Neighbor trade</p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight">Marketplace</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Buy, sell, and hire services across Calamba barangays.
          </p>
        </div>
        <Link
          href="/market/chat"
          className="mt-1 flex size-10 items-center justify-center rounded-2xl border border-border bg-card text-primary"
          aria-label="Seller chats"
        >
          <MessageCircle className="size-5" />
        </Link>
      </div>

      <div className="mt-5">
        <Input
          value={market.query}
          onChange={(event) => market.setQuery(event.target.value)}
          placeholder="Search listings, sellers, barangay"
        />
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <FilterChip
          label="All"
          active={market.kind === "all"}
          onClick={() => market.setKind("all")}
        />
        {MARKET_KINDS.map((kind) => (
          <FilterChip
            key={kind}
            label={MARKET_KIND_META[kind].label}
            active={market.kind === kind}
            onClick={() => market.setKind(kind)}
          />
        ))}
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        <FilterChip
          label="All categories"
          active={market.category === "all"}
          onClick={() => market.setCategory("all")}
        />
        {MARKET_CATEGORIES.map((category) => (
          <FilterChip
            key={category}
            label={MARKET_CATEGORY_META[category].label}
            color={MARKET_CATEGORY_META[category].color}
            active={market.category === category}
            onClick={() => market.setCategory(category)}
          />
        ))}
      </div>

      <div className="mt-3">
        <NativeSelect
          value={market.location}
          onChange={(event) => market.setLocation(event.target.value)}
          aria-label="Filter by barangay"
        >
          {MARKET_LOCATIONS.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </NativeSelect>
      </div>

      {market.error ? (
        <p className="mt-4 text-sm text-danger">{market.error}</p>
      ) : null}

      {market.loading ? (
        <div className="mt-5 space-y-3">
          <Skeleton className="h-56 rounded-[20px]" />
          <Skeleton className="h-56 rounded-[20px]" />
        </div>
      ) : null}

      {!market.loading && market.listings.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-[20px] border border-border bg-card px-5 py-12 text-center">
          <Store className="size-6 text-muted-foreground" />
          <h2 className="mt-4 text-base font-semibold">No listings match</h2>
          <p className="mt-2 max-w-[240px] text-sm text-muted-foreground">
            Try another barangay, category, or post something your neighbors need.
          </p>
        </div>
      ) : null}

      <div className="mt-5 space-y-3 pb-20">
        {market.listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      <Link href="/market/new" className="fixed right-5 bottom-[118px] z-30 md:right-[calc(50%-215px+1.25rem)]">
        <Button className="h-12 rounded-2xl px-4 shadow-lg">
          <Plus className="size-4" />
          Post listing
        </Button>
      </Link>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3.5 py-2 text-[13px] font-semibold",
        active
          ? "border-transparent text-white"
          : "border-border bg-card text-muted-foreground",
      )}
      style={active ? { backgroundColor: color ?? "#2563EB" } : undefined}
    >
      {label}
    </button>
  );
}
