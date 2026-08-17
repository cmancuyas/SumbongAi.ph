"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  MARKET_CATEGORIES,
  MARKET_CATEGORY_META,
  MARKET_KIND_META,
  MARKET_KINDS,
  MARKET_LOCATIONS,
} from "@/lib/market/constants";
import { uploadMarketImage } from "@/lib/market/image";
import type { MarketCategory, MarketKind } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function ListingForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<MarketKind>("sell");
  const [category, setCategory] = useState<MarketCategory>("electronics");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Brgy. 1");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 4 - images.length)) {
        uploaded.push(await uploadMarketImage(file));
      }
      setImages((current) => [...current, ...uploaded].slice(0, 4));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const pesos = price.trim() === "" ? null : Number(price);
    try {
      const response = await fetch("/api/market/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          category,
          title,
          description,
          location,
          images,
          price_cents: pesos == null || Number.isNaN(pesos) ? null : Math.round(pesos * 100),
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { listing?: { id: string }; error?: string }
        | null;
      if (!response.ok || !payload?.listing) {
        throw new Error(payload?.error ?? "Could not publish listing");
      }
      router.push(`/market/${payload.listing.id}`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not publish listing");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="px-4 pt-6 pb-8">
      <Link href="/market" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" />
        Marketplace
      </Link>
      <p className="mt-5 text-kicker">New post</p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight">Post a listing</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sell an item, post a wanted ad, or offer a neighborhood service.
      </p>

      <form className="mt-5 space-y-4" onSubmit={(event) => void submit(event)}>
        <div className="grid grid-cols-3 gap-2">
          {MARKET_KINDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setKind(value)}
              className={cn(
                "rounded-2xl border px-2 py-3 text-center text-[13px] font-semibold",
                kind === value
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {MARKET_KIND_META[value].label}
            </button>
          ))}
        </div>

        <NativeSelect
          value={category}
          onChange={(event) => setCategory(event.target.value as MarketCategory)}
        >
          {MARKET_CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {MARKET_CATEGORY_META[value].label}
            </option>
          ))}
        </NativeSelect>

        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={kind === "buy" ? "What are you looking for?" : "Listing title"}
          required
        />
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Condition, meet-up, what's included"
          required
        />
        <Input
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder={kind === "service" ? "Rate in PHP (optional)" : "Price in PHP (optional)"}
        />
        <NativeSelect
          value={location}
          onChange={(event) => setLocation(event.target.value)}
        >
          {MARKET_LOCATIONS.filter((item) => item !== "All Calamba").map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </NativeSelect>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => void onFiles(event.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || images.length >= 4}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card text-sm font-semibold text-muted-foreground"
          >
            <ImagePlus className="size-4" />
            {uploading ? "Uploading…" : "Add photos"}
          </button>
          {images.length ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {images.map((src) => (
                <div key={src} className="relative overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-16 w-full object-cover" />
                  <button
                    type="button"
                    className="absolute top-1 right-1 rounded-full bg-background/80 p-0.5"
                    onClick={() => setImages((current) => current.filter((item) => item !== src))}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <Button type="submit" className="h-12 w-full" disabled={saving || uploading}>
          {saving ? "Publishing…" : "Publish listing"}
        </Button>
      </form>
    </div>
  );
}
