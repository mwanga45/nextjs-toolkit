import axios from "axios";
import { AUTH_ENDPOINTS } from "@/config/constants";
import { env } from "@/config/env";
import { tokenStorage, type TokenPair } from "@/lib/auth/token-storage";
import type { RawApiBody } from "./types";

/** Single in-flight refresh shared by every request that hits a 401. */
let inFlight: Promise<string | null> | null = null;

/**
 * Exchange the refresh token for a new pair. Uses a bare axios call (no
 * interceptors) so a failing refresh can never recurse into itself.
 * Resolves to the new access token, or null (and clears tokens) on failure.
 */
export function refreshTokens(): Promise<string | null> {
  if (inFlight) return inFlight;

  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return Promise.resolve(null);

  inFlight = axios
    .post<RawApiBody<Partial<TokenPair>>>(
      `${env.apiUrl}${AUTH_ENDPOINTS.refresh}`,
      { refreshToken },
      { timeout: env.apiTimeoutMs },
    )
    .then((response) => {
      const data = response.data?.data ?? response.data;
      const { accessToken, refreshToken: nextRefresh } = (data ??
        {}) as Partial<TokenPair>;
      if (!accessToken) throw new Error("Invalid refresh response");
      tokenStorage.setTokens({
        accessToken,
        refreshToken: nextRefresh ?? refreshToken,
      });
      return accessToken;
    })
    .catch(() => {
      tokenStorage.clear();
      return null;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}
