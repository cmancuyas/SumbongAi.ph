import Link from "next/link";
import { MapPin } from "lucide-react";

import { VerifiedSellerBadge } from "@/components/market/verified-badge";
import { Badge } from "@/components/ui/badge";
import { MARKET_CATEGORY_META, MARKET_KIND_META, formatMarketPrice } from "@/lib/market/constants";
import type { MarketListing } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function ListingCard({ listing }: { listing: MarketListing }) {
  const image = listing.images[0];
  const category = MARKET_CATEGORY_META[listing.category];

  return (
    <Link
      href={`/market/${listing.id}`}
      className="block overflow-hidden rounded-[20px] border border-white/6 bg-card"
    >
      <div className="relative h-36 overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="size-full object-cover" />
        ) : null}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Badge variant={listing.kind === "buy" ? "info" : listing.kind === "service" ? "success" : "warning"}>
            {MARKET_KIND_META[listing.kind].label}
          </Badge>
          {listing.status !== "active" ? (
            <Badge variant="outline">{listing.status}</Badge>
          ) : null}
        </div>
      </div>
      <div className="p-3.5">
        <p
          className="text-[10px] font-bold tracking-[0.14em] uppercase"
          style={{ color: category.color }}
        >
          {category.label}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-bold text-white">
          {listing.title}
        </h3>
        <p className="mt-2 text-base font-bold text-primary">
          {listing.price_cents === 0 ? "Free" : formatMarketPrice(listing.price_cents)}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </span>
          <span className="inline-flex items-center gap-1 truncate">
            <span className={cn("truncate", listing.seller.verified && "text-success")}>
              {listing.seller.name}
            </span>
            <VerifiedSellerBadge verified={listing.seller.verified} />
          </span>
        </div>
      </div>
    </Link>
  );
}
