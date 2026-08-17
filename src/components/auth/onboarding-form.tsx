"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField, FormHint, FormLabel } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { CITY } from "@/lib/data";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function OnboardingForm() {
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(
    profile?.full_name || String(user?.user_metadata.full_name ?? user?.user_metadata.name ?? ""),
  );
  const [mobileNumber, setMobileNumber] = useState(profile?.mobile_number ?? "");
  const [location, setLocation] = useState(
    profile?.location || `${CITY.name}, ${CITY.region}`,
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!profile && !user) return;
    setFullName(
      profile?.full_name ||
        String(user?.user_metadata.full_name ?? user?.user_metadata.name ?? ""),
    );
    setMobileNumber(profile?.mobile_number ?? "");
    setLocation(profile?.location || `${CITY.name}, ${CITY.region}`);
  }, [profile, user]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setPending(true);
    setError(null);
    const supabase = createSupabaseBrowserClient();

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        mobile_number: mobileNumber,
        location,
      })
      .eq("id", user.id);

    if (profileError) {
      setPending(false);
      setError(profileError.message);
      return;
    }

    const { error: metaError } = await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        mobile_number: mobileNumber,
        location,
        profile_complete: true,
      },
    });

    setPending(false);

    if (metaError) {
      setError(metaError.message);
      return;
    }

    await refreshProfile();
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="px-4 pt-10">
      <p className="text-kicker">Finish setup</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight">
        Complete your profile
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Google accounts need a mobile number and location before entering the live feed.
      </p>

      {error ? (
        <div className="mt-5">
          <StatusAlert variant="danger" title="Could not save profile">
            {error}
          </StatusAlert>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <FormField>
          <FormLabel htmlFor="fullName">Full name</FormLabel>
          <Input
            id="fullName"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </FormField>
        <FormField>
          <FormLabel htmlFor="mobile">Mobile number</FormLabel>
          <Input
            id="mobile"
            type="tel"
            required
            value={mobileNumber}
            onChange={(event) => setMobileNumber(event.target.value)}
            placeholder="+63 917 000 0000"
          />
        </FormField>
        <FormField>
          <FormLabel htmlFor="location">Location</FormLabel>
          <Input
            id="location"
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
          <FormHint>Barangay or city used for nearby dispatch.</FormHint>
        </FormField>
        <Button type="submit" size="xl" disabled={pending}>
          {pending ? "Saving…" : "Enter SumbongAI"}
        </Button>
      </form>
    </div>
  );
}
