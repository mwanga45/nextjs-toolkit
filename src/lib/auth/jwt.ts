import { z } from "zod";

/**
 * Client-side JWT helpers.
 *
 * IMPORTANT: these only DECODE tokens. A browser can never verify a signature
 * safely (it would need the secret). Your backend verifies every token on every
 * request; the frontend only reads claims (role, expiry) to shape the UI.
 */
export const roleSchema = z.enum(["user", "admin"]);
export type Role = z.infer<typeof roleSchema>;

const claimsSchema = z.object({
  sub: z.string().min(1),
  role: roleSchema.default("user"),
  exp: z.number().optional(),
  iat: z.number().optional(),
  email: z.string().optional(),
  name: z.string().optional(),
});

export type JwtClaims = z.infer<typeof claimsSchema>;

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Decode a JWT payload. Returns null for anything malformed. */
export function decodeToken(
  token: string | null | undefined,
): JwtClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const payload: unknown = JSON.parse(base64UrlDecode(parts[1]));
    const parsed = claimsSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Expiry as a unix timestamp in seconds, or null when absent/invalid. */
export function getTokenExpiry(
  token: string | null | undefined,
): number | null {
  return decodeToken(token)?.exp ?? null;
}

/** True when the token is missing, malformed, or expires within `leewaySeconds`. */
export function isTokenExpired(
  token: string | null | undefined,
  leewaySeconds = 0,
): boolean {
  const claims = decodeToken(token);
  if (!claims) return true;
  if (!claims.exp) return false;
  return claims.exp <= Math.floor(Date.now() / 1000) + leewaySeconds;
}
