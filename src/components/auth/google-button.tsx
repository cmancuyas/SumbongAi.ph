"use client";

import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function GoogleButton({
  label = "Continue with Google",
  nextPath = "/",
}: {
  label?: string;
  nextPath?: string;
}) {
  async function onClick() {
    if (!isSupabaseConfigured()) return;

    const supabase = createSupabaseBrowserClient();
    const origin = window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full border-border bg-surface"
      onClick={onClick}
    >
      <GoogleMark />
      {label}
    </Button>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.7h5.2c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
      />
      <path
        fill="#34A853"
        d="M6.6 14.3l-.8.6-2.4 1.9C5.1 19.7 8.3 21.6 12 21.6c2.4 0 4.4-.8 5.9-2.2l-3.1-2.4c-.8.6-1.9.9-2.8.9-2.2 0-4-1.5-4.7-3.5z"
      />
      <path
        fill="#4A90E2"
        d="M3.4 7.2C2.5 9 2.5 11 2.5 12s0 3 .9 4.8l3.2-2.5C6.4 13.5 6.3 12.8 6.3 12s.1-1.5.3-2.3z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.8c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.4 3.1 14.4 2.4 12 2.4 8.3 2.4 5.1 4.3 3.4 7.2l3.2 2.5C8 7.7 9.8 5.8 12 5.8z"
      />
    </svg>
  );
}
