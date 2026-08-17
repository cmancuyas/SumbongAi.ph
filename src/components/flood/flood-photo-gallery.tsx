"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { FloodPhoto } from "@/lib/flood/types";
import { cn } from "@/lib/utils";

export function FloodPhotoGallery({
  photos,
  className,
}: {
  photos: FloodPhoto[];
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  if (!photos.length) {
    return (
      <div
        className={cn(
          "flex h-44 items-center justify-center rounded-[20px] border border-dashed border-border bg-card text-sm text-muted-foreground",
          className,
        )}
      >
        No photos attached
      </div>
    );
  }

  const photo = photos[Math.min(index, photos.length - 1)];

  return (
    <div className={cn("overflow-hidden rounded-[20px] border border-border bg-card", className)}>
      <div className="relative aspect-[4/3] bg-[#0f172a]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.public_url}
          alt={`Flood photo ${index + 1} of ${photos.length}`}
          className="size-full object-cover"
        />
        {photos.length > 1 ? (
          <>
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              className="absolute top-1/2 left-2 -translate-y-1/2"
              onClick={() => setIndex((current) => (current === 0 ? photos.length - 1 : current - 1))}
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              className="absolute top-1/2 right-2 -translate-y-1/2"
              onClick={() => setIndex((current) => (current === photos.length - 1 ? 0 : current + 1))}
              aria-label="Next photo"
            >
              <ChevronRight className="size-4" />
            </Button>
          </>
        ) : null}
        <p className="absolute right-3 bottom-3 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
          {index + 1}/{photos.length}
        </p>
      </div>
      {photos.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto p-2">
          {photos.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              className={cn(
                "size-14 shrink-0 overflow-hidden rounded-xl border",
                itemIndex === index ? "border-primary" : "border-transparent opacity-70",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.public_url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
