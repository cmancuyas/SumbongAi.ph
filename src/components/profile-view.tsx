"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, LogOut, MapPin, Radio, ShieldCheck } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { profile as demoProfile } from "@/lib/data";

export function ProfileView() {
  const { user, profile, loading, signOut } = useAuth();
  const { isAdmin, isStaff } = useRole();
  const [push, setPush] = useState(true);
  const [shareLocation, setShareLocation] = useState(true);

  const name = profile?.full_name || demoProfile.name;
  const location = profile?.location || demoProfile.city;
  const roleLabel = profile ? ROLE_LABELS[profile.role] : demoProfile.role;
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="px-4 pt-6">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
        Community identity
      </p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight text-white">
        Profile
      </h1>

      <section className="mt-6 flex flex-col items-center rounded-[24px] border border-white/6 bg-card px-5 py-7">
        <Avatar className="size-24 after:border-white/10">
          {profile?.avatar_url ? (
            <AvatarImage src={profile.avatar_url} alt={name} />
          ) : null}
          <AvatarFallback className="bg-primary/20 text-2xl font-bold text-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
        <h2 className="mt-4 text-xl font-bold text-white">{name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {user?.email || demoProfile.handle}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-[12px] font-semibold text-success">
          <ShieldCheck className="size-3.5" />
          {roleLabel}
        </div>
        <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {location}
        </p>
        {profile?.mobile_number ? (
          <p className="mt-1 text-xs text-muted-foreground">{profile.mobile_number}</p>
        ) : null}
      </section>

      <section className="mt-6 space-y-3">
        <h3 className="text-sm font-semibold text-white">Settings</h3>
        <div className="overflow-hidden rounded-[20px] border border-white/6 bg-card">
          <SettingRow
            icon={<Bell className="size-4 text-primary" />}
            title="Push alerts"
            detail="Critical incidents near you"
            control={<Switch checked={push} onCheckedChange={setPush} />}
          />
          <SettingRow
            icon={<MapPin className="size-4 text-flood" />}
            title="Location sharing"
            detail="Used only during SOS reports"
            control={
              <Switch
                checked={shareLocation}
                onCheckedChange={setShareLocation}
              />
            }
          />
        </div>
      </section>

      {isStaff ? (
        <Link
          href="/respond"
          className="mt-4 flex h-12 items-center justify-center gap-2 rounded-2xl border border-success/30 bg-success/10 text-sm font-semibold text-success"
        >
          <Radio className="size-4" />
          Open responder dashboard
        </Link>
      ) : null}

      {isAdmin ? (
        <Link
          href="/admin"
          className="mt-4 flex h-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-sm font-semibold text-primary"
        >
          Open barangay admin portal
        </Link>
      ) : null}

      <Button
        variant="outline"
        className="mt-3 h-12 w-full rounded-2xl"
        disabled={loading || !user}
        onClick={() => void signOut()}
      >
        <LogOut className="size-4" />
        Sign out
      </Button>
    </div>
  );
}

function SettingRow({
  icon,
  title,
  detail,
  control,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-white/6 px-4 py-4 last:border-b-0">
      <div className="flex size-9 items-center justify-center rounded-2xl bg-muted">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      {control}
    </div>
  );
}
