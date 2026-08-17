"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Flame } from "lucide-react";

import { StatusAlert } from "@/components/ui/alert";
import { AppNav } from "@/components/ui/app-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormError,
  FormField,
  FormHint,
  FormLabel,
  NativeSelect,
} from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from "@/lib/design-system";

const swatches = [
  { name: "Primary", value: colors.primary, className: "bg-primary" },
  { name: "Success", value: colors.success, className: "bg-success" },
  { name: "Warning", value: colors.warning, className: "bg-warning" },
  { name: "Danger", value: colors.danger, className: "bg-danger" },
  { name: "Background", value: colors.background, className: "bg-background ring-1 ring-border" },
  { name: "Surface", value: colors.surface, className: "bg-surface ring-1 ring-border" },
];

const typeRows = [
  { name: "Kicker", className: typography.kicker, sample: "Active command dispatch" },
  { name: "Display", className: typography.display, sample: "SumbongAI" },
  { name: "H1", className: typography.h1, sample: "Report Incident" },
  { name: "H2", className: typography.h2, sample: "Community Map" },
  { name: "H3", className: typography.h3, sample: "Verification status" },
  { name: "Body", className: typography.body, sample: "Nearby responders are being notified." },
  { name: "Body muted", className: typography.bodyMuted, sample: "14.2110° N, 121.1653° E" },
  { name: "Caption", className: typography.caption, sample: "5 min ago · 0.8 km" },
];

export function DesignSystemCatalog() {
  const [alertsOn, setAlertsOn] = useState(true);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-16 md:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to app
      </Link>

      <p className="text-kicker">SumbongAI design system</p>
      <h1 className="mt-2 text-display">Emergency Response + Community</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
        Shared tokens and shadcn components for the mobile-first reporting
        platform. Use these primitives instead of one-off colors or sizes.
      </p>

      <Section title="Colors">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {swatches.map((swatch) => (
            <div key={swatch.name} className="overflow-hidden rounded-2xl border border-border">
              <div className={`h-20 ${swatch.className}`} />
              <div className="bg-card px-3 py-3">
                <p className="text-sm font-semibold">{swatch.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{swatch.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography scale">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
          {typeRows.map((row) => (
            <div key={row.name} className="grid gap-1 border-b border-border/70 pb-4 last:border-0 last:pb-0 md:grid-cols-[140px_1fr]">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {row.name}
              </p>
              <p className={row.className}>{row.sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spacing system">
        <div className="space-y-2 rounded-2xl border border-border bg-card p-5">
          {Object.entries(spacing).map(([key, value]) => (
            <div key={key} className="flex items-center gap-4">
              <span className="w-16 font-mono text-xs text-muted-foreground">
                {key} · {value}
              </span>
              <div
                className="h-3 rounded-full bg-primary/80"
                style={{ width: value }}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Radius system">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {Object.entries(radii).map(([key, value]) => (
            <div
              key={key}
              className="border border-border bg-card p-5"
              style={{ borderRadius: value }}
            >
              <p className="text-sm font-semibold">{key}</p>
              <p className="font-mono text-xs text-muted-foreground">{value}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Shadows">
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(shadows).map(([key, value]) => (
            <div
              key={key}
              className="rounded-2xl border border-border bg-card p-5"
              style={{ boxShadow: value }}
            >
              <p className="text-sm font-semibold">{key}</p>
              <p className="mt-1 font-mono text-[11px] leading-5 text-muted-foreground">
                {value}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="success">Success</Button>
          <Button variant="warning">Warning</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="sos" size="sos">
            SOS
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="xs">XS</Button>
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
        </div>
        <Button size="xl" variant="danger" className="mt-4 max-w-sm">
          Submit report
        </Button>
      </Section>

      <Section title="Alerts">
        <div className="space-y-3">
          <StatusAlert variant="info" title="Dispatch update">
            New flood reports are clustering around Crossing.
          </StatusAlert>
          <StatusAlert variant="success" title="Report verified">
            AI confirmed this incident with 94% confidence.
          </StatusAlert>
          <StatusAlert variant="warning" title="Lane blocked">
            SLEX northbound is delayed near Canlubang exit.
          </StatusAlert>
          <StatusAlert variant="danger" title="Critical fire nearby">
            Residential fire on Rizal Ave is 0.8 km from you.
          </StatusAlert>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Primary</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="success">Verified</Badge>
          <Badge variant="warning">Moderate</Badge>
          <Badge variant="danger">Critical</Badge>
          <Badge variant="critical">SOS</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="secondary">Community</Badge>
        </div>
      </Section>

      <Section title="Cards">
        <div className="grid gap-4 md:grid-cols-2">
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Incident card</CardTitle>
              <CardDescription>Elevated surface for live feed items.</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="flex items-center gap-2">
                <Badge variant="danger">Fire</Badge>
                <Badge variant="warning">Moderate</Badge>
              </div>
            </CardContent>
          </Card>
          <Card variant="interactive" className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-danger/15 text-danger">
                <Flame className="size-5" />
              </div>
              <div>
                <p className="font-semibold">Interactive card</p>
                <p className="text-sm text-muted-foreground">
                  Hover and tap states for lists.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Navigation">
        <div className="relative mx-auto h-40 max-w-[430px] overflow-hidden rounded-[28px] border border-border bg-background">
          <div className="px-4 pt-4">
            <p className="text-kicker">Bottom navigation</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Home · Map · SOS · Alerts · Profile
            </p>
          </div>
          <AppNav className="px-2" />
        </div>
      </Section>

      <Section title="Form controls">
        <div className="grid gap-5 rounded-2xl border border-border bg-card p-5 md:grid-cols-2">
          <FormField>
            <FormLabel htmlFor="street">Location</FormLabel>
            <Input id="street" placeholder="Rizal Ave, Calamba City" />
            <FormHint>GPS can lock this automatically during SOS.</FormHint>
          </FormField>
          <FormField>
            <FormLabel htmlFor="type">Incident type</FormLabel>
            <NativeSelect id="type" defaultValue="fire">
              <option value="fire">Fire</option>
              <option value="flood">Flood</option>
              <option value="accident">Accident</option>
              <option value="crime">Crime</option>
            </NativeSelect>
          </FormField>
          <FormField className="md:col-span-2">
            <FormLabel htmlFor="notes">Description</FormLabel>
            <Textarea id="notes" placeholder="What is happening right now?" />
            <FormError>Add at least 12 characters before submitting.</FormError>
          </FormField>
          <label className="flex items-center gap-3 text-sm">
            <Checkbox defaultChecked />
            Share my location with responders
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2">
              <Bell className="size-4 text-primary" />
              Push alerts
            </span>
            <Switch checked={alertsOn} onCheckedChange={setAlertsOn} />
          </label>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-h2">{title}</h2>
      {children}
    </section>
  );
}
