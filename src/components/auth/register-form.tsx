"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { GoogleButton } from "@/components/auth/google-button";
import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FormField,
  FormHint,
  FormLabel,
} from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { AUTH_PATHS } from "@/lib/auth/routes";
import { CITY } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function RegisterForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [location, setLocation] = useState(`${CITY.name}, ${CITY.region}`);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!configured) {
      setError("Supabase is not configured. Add your project keys to .env.local.");
      return;
    }

    setPending(true);
    const supabase = createSupabaseBrowserClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          mobile_number: mobileNumber,
          location,
          profile_complete: true,
        },
      },
    });
    setPending(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (!data.session) {
      setNotice("Check your email to confirm this account, then log in.");
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <div className="px-4 pt-8">
      <p className="text-kicker">Join the command net</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight">Register</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        New accounts start as Citizen. Admins can promote Responders later.
      </p>

      {error ? (
        <div className="mt-5">
          <StatusAlert variant="danger" title="Could not register">
            {error}
          </StatusAlert>
        </div>
      ) : null}

      {notice ? (
        <div className="mt-5">
          <StatusAlert variant="success" title="Confirm your email">
            {notice}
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
            placeholder="Maria Santos"
          />
        </FormField>
        <FormField>
          <FormLabel htmlFor="email">Email</FormLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@email.com"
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
            placeholder={`${CITY.name}, ${CITY.region}`}
          />
          <FormHint>Used to route nearby incident alerts.</FormHint>
        </FormField>
        <FormField>
          <FormLabel htmlFor="password">Password</FormLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>
        <Button type="submit" size="xl" disabled={pending}>
          {pending ? "Creating account…" : "Create citizen account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton label="Register with Google" />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href={AUTH_PATHS.login} className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </div>
  );
}
