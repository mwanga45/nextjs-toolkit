import { NextRequest, NextResponse } from "next/server";
import { env } from "@/config/env";
import { isAuthRoute, isProtectedRoute } from "@/config/routes";
import { isTokenExpired } from "@/lib/auth/jwt";

/**
 * Route guard (the Next.js 16 name for `middleware`; same behaviour).
 *
 * It only decides who may SEE a page, using the token cookies. It cannot verify
 * signatures (no secret on the frontend); your backend still enforces access on
 * every API call.
 *
 *  - protected page, no tokens at all      -> /login?next=...
 *  - protected page, expired access token  -> allowed through; the axios client
 *    refreshes it using the refresh token on the first request
 *  - login/register pages, valid session   -> /dashboard
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = request.cookies.get(env.accessTokenKey)?.value;
  const refreshToken = request.cookies.get(env.refreshTokenKey)?.value;

  const accessValid = Boolean(accessToken) && !isTokenExpired(accessToken);
  const canRefresh = Boolean(refreshToken);

  if (isProtectedRoute(pathname) && !accessValid && !canRefresh) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute(pathname) && accessValid) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
  ],
};
