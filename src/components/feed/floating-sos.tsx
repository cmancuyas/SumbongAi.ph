"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FloatingSos({
  href = "/sos",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Report an emergency SOS"
      className={cn(
        buttonVariants({ variant: "sos", size: "sos" }),
        "absolute right-4 bottom-[7.25rem] z-30",
        className,
      )}
    >
      SOS
    </Link>
  );
}
