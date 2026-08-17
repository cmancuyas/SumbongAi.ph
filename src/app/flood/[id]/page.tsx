"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { FloodDetailsModal } from "@/components/flood/flood-details-modal";

export default function FloodReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  return (
    <div className="min-h-dvh bg-[#0f172a]">
      <div className="px-4 pt-5">
        <Link
          href="/flood"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
          Flood map
        </Link>
      </div>
      <FloodDetailsModal reportId={id} onClose={() => router.push("/flood")} />
    </div>
  );
}
