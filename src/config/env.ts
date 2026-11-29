import { z } from "zod";

/**
 * Frontend-only environment. Every variable is public (NEXT_PUBLIC_*), because
 * this project ships no server code and holds no secrets.
 *
 * Each variable is read literally (process.env.NEXT_PUBLIC_X) so Next.js can
 * inline it into the client bundle and the proxy.
 */
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_ACCESS_TOKEN_KEY: z.string().min(1),
  NEXT_PUBLIC_REFRESH_TOKEN_KEY: z.string().min(1),
  NEXT_PUBLIC_API_TIMEOUT_MS: z.coerce.number().int().positive(),
  NEXT_PUBLIC_REFRESH_LEEWAY_SECONDS: z.coerce.number().int().nonnegative(),
});

const raw = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_APP_URL:
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  NEXT_PUBLIC_ACCESS_TOKEN_KEY:
    process.env.NEXT_PUBLIC_ACCESS_TOKEN_KEY ?? "access_token",
  NEXT_PUBLIC_REFRESH_TOKEN_KEY:
    process.env.NEXT_PUBLIC_REFRESH_TOKEN_KEY ?? "refresh_token",
  NEXT_PUBLIC_API_TIMEOUT_MS: process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? "15000",
  NEXT_PUBLIC_REFRESH_LEEWAY_SECONDS:
    process.env.NEXT_PUBLIC_REFRESH_LEEWAY_SECONDS ?? "30",
};

const parsed = schema.safeParse(raw);

if (!parsed.success) {
  const details = Object.entries(parsed.error.flatten().fieldErrors)
    .map(([key, errors]) => `  ${key}: ${errors?.join(", ")}`)
    .join("\n");
  throw new Error(`Invalid environment variables:\n${details}`);
}

export const env = {
  apiUrl: parsed.data.NEXT_PUBLIC_API_URL.replace(/\/$/, ""),
  appUrl: parsed.data.NEXT_PUBLIC_APP_URL,
  accessTokenKey: parsed.data.NEXT_PUBLIC_ACCESS_TOKEN_KEY,
  refreshTokenKey: parsed.data.NEXT_PUBLIC_REFRESH_TOKEN_KEY,
  apiTimeoutMs: parsed.data.NEXT_PUBLIC_API_TIMEOUT_MS,
  refreshLeewaySeconds: parsed.data.NEXT_PUBLIC_REFRESH_LEEWAY_SECONDS,
} as const;
