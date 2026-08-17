"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { GoogleButton } from "@/components/auth/google-button";
import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField, FormLabel } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { AUTH_PATHS, getSafeNextPath } from "@/lib/auth/routes";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const queryError = searchParams.get("error");
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(queryError);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!configured) {
      setError("Supabase is not configured. Add your project keys to .env.local.");
      return;
    }

    setPending(true);
    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPending(false);

    if (signInError) {
      setError("Invalid email or password.");
      return;
    }

    router.replace(nextPath);
    router.refresh();
  }

  return (
    <div className="px-4 pt-10">
      <p className="text-kicker">SumbongAI access</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Email or Google. Command dispatch stays locked to verified sessions.
      </p>

      {!configured ? (
        <div className="mt-5">
          <StatusAlert variant="warning" title="Supabase keys missing">
            Copy `.env.example` to `.env.local` and add your project URL and anon key.
          </StatusAlert>
        </div>
      ) : null}

      {error ? (
        <div className="mt-5">
          <StatusAlert variant="danger" title="Could not sign in">
            {error}
          </StatusAlert>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <FormField>
          <FormLabel htmlFor="email">Email</FormLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@calamba.gov.ph"
          />
        </FormField>
        <FormField>
          <FormLabel htmlFor="password">Password</FormLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </FormField>
        <Button type="submit" size="xl" disabled={pending}>
          {pending ? "Signing in…" : "Log in"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton nextPath={nextPath} />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to SumbongAI?{" "}
        <Link href={AUTH_PATHS.register} className="font-semibold text-primary">
          Create an account
        </Link>
      </p>
    </div>
  );
}
