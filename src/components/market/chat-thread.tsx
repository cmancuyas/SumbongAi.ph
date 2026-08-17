"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";

import { VerifiedSellerBadge } from "@/components/market/verified-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { MarketActor, MarketThreadDetail } from "@/lib/market/types";
import { cn } from "@/lib/utils";

export function ChatThread({ threadId }: { threadId: string }) {
  const { user } = useAuth();
  const [thread, setThread] = useState<MarketThreadDetail | null>(null);
  const [actor, setActor] = useState<MarketActor | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  async function load() {
    const response = await fetch(`/api/market/threads/${threadId}`, { cache: "no-store" });
    const payload = (await response.json().catch(() => null)) as
      | { thread?: MarketThreadDetail; actor?: MarketActor; error?: string }
      | null;
    if (!response.ok || !payload?.thread) {
      throw new Error(payload?.error ?? "Chat not found");
    }
    setThread(payload.thread);
    setActor(payload.actor ?? null);
    return payload.thread;
  }

  useEffect(() => {
    let cancelled = false;
    load().catch((cause) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : "Chat not found");
    });
    const timer = window.setInterval(() => {
      void load().catch(() => undefined);
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel(`market-thread-${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "market_messages",
          filter: `thread_id=eq.${threadId}`,
        },
        () => {
          void load().catch(() => undefined);
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [thread?.messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(`/api/market/threads/${threadId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { thread?: MarketThreadDetail; error?: string }
        | null;
      if (!response.ok || !payload?.thread) {
        throw new Error(payload?.error ?? "Send failed");
      }
      setThread(payload.thread);
      setBody("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  if (error && !thread) {
    return (
      <div className="px-4 pt-16 text-center">
        <p className="font-semibold">Chat unavailable</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Link href="/market/chat" className="mt-4 inline-block text-sm font-semibold text-primary">
          Back to inbox
        </Link>
      </div>
    );
  }

  if (!thread) {
    return <p className="px-4 pt-10 text-sm text-muted-foreground">Opening chat…</p>;
  }

  const selfId = actor?.id ?? user?.id;

  return (
    <div className="flex min-h-[calc(100dvh-118px)] flex-col">
      <header className="border-b border-border px-4 py-3">
        <Link href="/market/chat" className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <ArrowLeft className="size-3.5" />
          Inbox
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <h1 className="text-base font-bold">{thread.peer_name}</h1>
          <VerifiedSellerBadge verified={thread.peer_verified} />
        </div>
        <Link href={`/market/${thread.listing_id}`} className="text-xs text-primary">
          {thread.listing_title}
        </Link>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {thread.messages.map((message) => {
          const mine = message.sender_id === selfId;
          return (
            <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-5",
                  mine ? "bg-primary text-white" : "bg-card text-foreground",
                )}
              >
                {!mine ? (
                  <p className="mb-1 text-[10px] font-semibold text-muted-foreground">
                    {message.sender_name}
                  </p>
                ) : null}
                {message.body}
              </div>
            </div>
          );
        })}
      </div>

      {error ? <p className="px-4 text-xs text-danger">{error}</p> : null}

      <form
        className="flex gap-2 border-t border-border px-4 py-3"
        onSubmit={(event) => void send(event)}
      >
        <Input
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Message the seller"
        />
        <Button type="submit" size="icon" disabled={sending || !body.trim()}>
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
