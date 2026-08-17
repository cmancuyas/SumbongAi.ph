"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

import { VerifiedSellerBadge } from "@/components/market/verified-badge";
import { useAdminFetch } from "@/hooks/use-admin-api";
import type { MarketActor, MarketThread } from "@/lib/market/types";
import { formatRelativeTime } from "@/lib/data";

export function ChatInbox() {
  const { data, loading, error } = useAdminFetch<{
    threads: MarketThread[];
    actor: MarketActor;
  }>("/api/market/threads");

  return (
    <div className="px-4 pt-6">
      <Link href="/market" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" />
        Marketplace
      </Link>
      <p className="mt-5 text-kicker">Inbox</p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight">Seller chats</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Messages stay on this listing so you can keep meet-ups local.
      </p>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading chats…</p>
      ) : null}

      {!loading && (data?.threads.length ?? 0) === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[20px] border border-border bg-card px-5 py-12 text-center">
          <MessageCircle className="size-6 text-muted-foreground" />
          <h2 className="mt-4 text-base font-semibold">No chats yet</h2>
          <p className="mt-2 max-w-[240px] text-sm text-muted-foreground">
            Open a listing and tap Chat seller to start a thread.
          </p>
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
        {(data?.threads ?? []).map((thread) => (
          <Link
            key={thread.id}
            href={`/market/chat/${thread.id}`}
            className="flex gap-3 rounded-[20px] border border-white/6 bg-card p-3.5"
          >
            <div className="size-14 overflow-hidden rounded-2xl bg-muted">
              {thread.listing_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thread.listing_image} alt="" className="size-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold">{thread.peer_name}</p>
                <VerifiedSellerBadge verified={thread.peer_verified} />
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {thread.listing_title}
              </p>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {thread.last_message ?? "No messages yet"}
              </p>
            </div>
            {thread.last_message_at ? (
              <span className="text-[11px] text-muted-foreground">
                {formatRelativeTime(thread.last_message_at)}
              </span>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
