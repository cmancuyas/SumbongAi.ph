import { ListingDetail, ListingDetailSkeleton } from "@/components/market/listing-detail";
import { getListing } from "@/lib/market/service";

export const dynamic = "force-dynamic";

export default async function MarketListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListing(id);

  if (!listing) {
    return (
      <div className="px-4 pt-16 text-center">
        <h1 className="text-2xl font-bold">Listing not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This post may have been closed or moved.
        </p>
      </div>
    );
  }

  return <ListingDetail listing={listing} />;
}

export function MarketListingFallback() {
  return <ListingDetailSkeleton />;
}
