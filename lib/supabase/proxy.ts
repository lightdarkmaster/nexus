import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const { url, key, configured } = getSupabaseEnv();
  const pathname = request.nextUrl.pathname;
  const isSetupRoute = pathname.startsWith("/setup");
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/public") ||
    pathname === "/";

  if (!configured || !url || !key) {
    if (!isSetupRoute && !isPublicAsset) {
      const nextUrl = request.nextUrl.clone();
      nextUrl.pathname = "/setup";
      nextUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(nextUrl);
    }
    return supabaseResponse;
  }

  if (isSetupRoute) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/dashboard";
    nextUrl.search = "";
    return NextResponse.redirect(nextUrl);
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Do not run code between createServerClient and getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/auth");

  if (!user && !isAuthRoute && !isPublicAsset) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/login";
    nextUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(nextUrl);
  }

  if (user && (pathname === "/login" || pathname === "/register")) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/dashboard";
    return NextResponse.redirect(nextUrl);
  }

  return supabaseResponse;
}
