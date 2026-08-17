"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, MapPin, Radio } from "lucide-react";

import { AlertCard } from "@/components/feed/alert-card";
import { AnnouncementCard } from "@/components/feed/announcement-card";
import { FeedEmptyState, FeedErrorState } from "@/components/feed/empty-state";
import { FeedSkeleton } from "@/components/feed/feed-skeleton";
import { FeedTabs } from "@/components/feed/feed-tabs";
import { FloatingSos } from "@/components/feed/floating-sos";
import { ReportCard } from "@/components/feed/report-card";
import { FloodWatchCard } from "@/components/flood/flood-watch-card";
import { QuakeWatchCard } from "@/components/quake/quake-watch-card";
import { IncidentCard } from "@/components/incident-card";
import { SearchBar } from "@/components/search-bar";
import { Badge } from "@/components/ui/badge";
import { LivePulse } from "@/components/realtime/live-pulse";
import { useAuth } from "@/hooks/use-auth";
import { useHomeFeed } from "@/hooks/use-home-feed";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { useRole } from "@/hooks/use-role";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { CITY } from "@/lib/data";

export function HomeFeed() {
  const { user } = useAuth();
  const { role, isStaff, isAdmin } = useRole();
  const { live } = useRealtimeStatus();
  const feed = useHomeFeed();

  return (
    <div className="px-4 pt-6">
      <header className="mb-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-kicker">Active command dispatch</p>
          <LivePulse live={live} />
        </div>
        <div className="mt-1 flex items-center gap-2">
          <MapPin className="size-5 text-primary" />
          <h1 className="text-[28px] leading-none font-bold tracking-tight">
            {CITY.name}
          </h1>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{CITY.coordinates}</p>
        {role ? (
          <Badge variant="info" className="mt-3">
            {user?.email} · {ROLE_LABELS[role]}
          </Badge>
        ) : null}
      </header>

      {isAdmin ? (
        <Link
          href="/admin"
          className="mb-3 flex min-h-14 items-center gap-3 rounded-[20px] border border-primary/25 bg-primary/10 px-4 py-3"
        >
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/20 text-primary">
            <LayoutDashboard className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Barangay admin portal</p>
            <p className="text-xs text-muted-foreground">
              Citizens, incidents, broadcasts, analytics
            </p>
          </div>
        </Link>
      ) : null}

      {isStaff ? (
        <Link
          href="/respond"
          className="mb-5 flex min-h-14 items-center gap-3 rounded-[20px] border border-success/25 bg-success/10 px-4 py-3"
        >
          <div className="flex size-10 items-center justify-center rounded-2xl bg-success/20 text-success">
            <Radio className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Responder dashboard</p>
            <p className="text-xs text-muted-foreground">
              Live queue · Accept, reject, navigate, resolve
            </p>
          </div>
        </Link>
      ) : null}

      <FloodWatchCard />
      <QuakeWatchCard />

      <SearchBar
        value={feed.query}
        onChange={feed.setQuery}
        disabled={feed.status === "loading"}
        placeholder="Search nearby reports and news…"
      />

      <div className="mt-4">
        <FeedTabs
          value={feed.section}
          counts={feed.counts}
          onChange={feed.setSection}
        />
      </div>

      <div
        id={`feed-panel-${feed.section}`}
        role="tabpanel"
        aria-labelledby={`feed-tab-${feed.section}`}
        className="mt-5"
        aria-busy={feed.status === "loading"}
        aria-live="polite"
      >
        {feed.status === "loading" && !feed.data ? <FeedSkeleton /> : null}

        {feed.status === "error" && !feed.data ? (
          <FeedErrorState onRetry={() => void feed.reload()} />
        ) : null}

        {(feed.status === "success" || feed.data) && feed.section === "nearby" ? (
          <NearbySection feed={feed} />
        ) : null}

        {(feed.status === "success" || feed.data) && feed.section === "emergency" ? (
          <EmergencySection feed={feed} />
        ) : null}

        {(feed.status === "success" || feed.data) && feed.section === "announcements" ? (
          <ListOrEmpty feed={feed}>
            {feed.items.announcements.map((item) => (
              <AnnouncementCard key={item.id} item={item} />
            ))}
          </ListOrEmpty>
        ) : null}
      </div>

      <FloatingSos />
    </div>
  );
}

function NearbySection({ feed }: { feed: ReturnType<typeof useHomeFeed> }) {
  const alerts = feed.query
    ? feed.criticalAlerts.filter((incident) =>
        feed.items.nearby.some((item) => item.id === incident.id),
      )
    : feed.criticalAlerts;

  if (feed.isEmpty) {
    return (
      <FeedEmptyState
        section="nearby"
        query={feed.query}
        onClear={() => feed.setQuery("")}
        onRetry={() => void feed.reload()}
      />
    );
  }

  return (
    <div className="space-y-5">
      {alerts.length > 0 ? (
        <section aria-label="Critical nearby alerts">
          <p className="mb-2 text-[12px] font-semibold tracking-wide text-danger uppercase">
            Live alerts
          </p>
          <div className="space-y-2">
            {alerts.map((incident) => (
              <AlertCard key={incident.id} incident={incident} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-label="Nearby incidents" className="space-y-3">
        <p className="text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
          Nearby incidents
        </p>
        {feed.items.nearby.map((incident, index) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            showMap={index === 0 || incident.type === "flood"}
          />
        ))}
      </section>
    </div>
  );
}

function EmergencySection({ feed }: { feed: ReturnType<typeof useHomeFeed> }) {
  if (feed.isEmpty) {
    return (
      <FeedEmptyState
        section="emergency"
        query={feed.query}
        onClear={() => feed.setQuery("")}
        onRetry={() => void feed.reload()}
      />
    );
  }

  return (
    <section aria-label="Emergency reports" className="space-y-3">
      {feed.items.emergency.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
    </section>
  );
}

function ListOrEmpty({
  feed,
  children,
}: {
  feed: ReturnType<typeof useHomeFeed>;
  children: ReactNode;
}) {
  if (feed.isEmpty) {
    return (
      <FeedEmptyState
        section={feed.section}
        query={feed.query}
        onClear={() => feed.setQuery("")}
        onRetry={() => void feed.reload()}
      />
    );
  }

  return <div className="space-y-3">{children}</div>;
}
