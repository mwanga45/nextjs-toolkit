import { env } from "@/config/env";
import { getTokenExpiry } from "@/lib/auth/jwt";

/**
 * Tokens live in cookies (not localStorage) so the Next.js proxy can read them
 * to guard routes before a page renders. They are written from the browser, so
 * they are NOT httpOnly; keep your CSP strict to limit XSS exposure.
 */

const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

function isBrowser(): boolean {
  return typeof document !== "undefined";
}

function readCookie(name: string): string | undefined {
  if (!isBrowser()) return undefined;
  const prefix = `${encodeURIComponent(name)}=`;
  const entry = document.cookie
    .split("; ")
    .find((part) => part.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : undefined;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (!isBrowser()) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function removeCookie(name: string): void {
  if (!isBrowser()) return;
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function maxAgeFor(token: string): number {
  const exp = getTokenExpiry(token);
  if (!exp) return DEFAULT_MAX_AGE_SECONDS;
  return Math.max(1, exp - Math.floor(Date.now() / 1000));
}

export const tokenStorage = {
  getAccessToken: () => readCookie(env.accessTokenKey),
  getRefreshToken: () => readCookie(env.refreshTokenKey),

  /**
   * The access cookie is kept for as long as the refresh token lives (not just
   * until the access token expires) so the proxy can tell "expired but
   * refreshable" apart from "signed out".
   */
  setTokens({ accessToken, refreshToken }: TokenPair): void {
    writeCookie(env.accessTokenKey, accessToken, maxAgeFor(refreshToken));
    writeCookie(env.refreshTokenKey, refreshToken, maxAgeFor(refreshToken));
  },

  clear(): void {
    removeCookie(env.accessTokenKey);
    removeCookie(env.refreshTokenKey);
  },
};
