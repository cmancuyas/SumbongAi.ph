import { NextResponse } from "next/server";

import { AUTH_PATHS, getSafeNextPath } from "@/lib/auth/routes";
import { isProfileComplete } from "@/lib/auth/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNextPath(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(`${origin}${AUTH_PATHS.login}?error=missing_code`);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}${AUTH_PATHS.login}?error=${encodeURIComponent(error.message)}`,
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const metadata = user.user_metadata ?? {};
    const fullName = String(metadata.full_name ?? metadata.name ?? "").trim();
    const avatar = String(metadata.avatar_url ?? metadata.picture ?? "").trim();
    const patch = {
      ...(fullName ? { full_name: fullName } : {}),
      ...(avatar ? { avatar_url: avatar } : {}),
    };

    if (Object.keys(patch).length > 0) {
      await supabase.from("profiles").update(patch).eq("id", user.id);
    }
  }

  const complete = isProfileComplete(user?.user_metadata);
  const destination = complete ? next : AUTH_PATHS.onboarding;

  return NextResponse.redirect(`${origin}${destination}`);
}
