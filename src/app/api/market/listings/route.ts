import { NextResponse } from "next/server";

import { fail, requireMarketActor } from "@/lib/market/http";
import { createListing, listListings } from "@/lib/market/service";
import { isMarketCategory, isMarketKind } from "@/lib/market/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const listings = await listListings();
    return NextResponse.json({ listings });
  } catch (error) {
    return fail(error, "Failed to load listings");
  }
}

export async function POST(request: Request) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = String(body?.kind ?? "");
  const category = String(body?.category ?? "");
  const title = String(body?.title ?? "");
  const description = String(body?.description ?? "");
  const location = String(body?.location ?? "Calamba City").trim() || "Calamba City";
  const images = Array.isArray(body?.images)
    ? body.images.filter((item): item is string => typeof item === "string")
    : [];
  const priceRaw = body?.price_cents;
  const price_cents =
    priceRaw == null || priceRaw === ""
      ? null
      : Number(priceRaw);

  if (!isMarketKind(kind) || !isMarketCategory(category)) {
    return NextResponse.json({ error: "Invalid listing type or category" }, { status: 400 });
  }
  if (price_cents != null && !Number.isFinite(price_cents)) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 });
  }

  try {
    const listing = await createListing(
      { kind, category, title, description, location, images, price_cents },
      auth.actor,
    );
    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to create listing");
  }
}
