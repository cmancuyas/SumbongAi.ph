import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isProfileComplete } from "@/lib/auth/roles";
import {
  AUTH_PATHS,
  DEFAULT_AFTER_LOGIN,
  isAuthEntryPath,
  isOnboardingPath,
  isPublicPath,
} from "@/lib/auth/routes";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/types";

function unauthorized(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = AUTH_PATHS.login;
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    if (isDemoMode()) {
      return NextResponse.next({ request });
    }

    if (request.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Service unavailable. Configure Supabase to launch." },
        { status: 503 },
      );
    }

    return new NextResponse("SumbongAI is not configured for production.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublicPath(pathname)) {
    return unauthorized(request);
  }

  if (user && isAuthEntryPath(pathname)) {
    const complete = isProfileComplete(user.user_metadata);
    const target = request.nextUrl.clone();
    target.pathname = complete ? DEFAULT_AFTER_LOGIN : AUTH_PATHS.onboarding;
    target.search = "";
    return NextResponse.redirect(target);
  }

  if (
    user &&
    !isProfileComplete(user.user_metadata) &&
    !isOnboardingPath(pathname) &&
    !isPublicPath(pathname)
  ) {
    const onboardingUrl = request.nextUrl.clone();
    onboardingUrl.pathname = AUTH_PATHS.onboarding;
    onboardingUrl.search = "";
    return NextResponse.redirect(onboardingUrl);
  }

  if (user && isOnboardingPath(pathname) && isProfileComplete(user.user_metadata)) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = DEFAULT_AFTER_LOGIN;
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return response;
}
