import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/config/env";
import { isTokenExpired } from "@/lib/auth/jwt";
import { tokenStorage } from "@/lib/auth/token-storage";
import { refreshTokens } from "./refresh";

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

/** Endpoints that must never trigger a refresh-and-retry on 401. */
const NO_REFRESH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

function redirectToLogin(): void {
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (pathname === "/login") return;
  const next = encodeURIComponent(`${pathname}${search}`);
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- hard reload clears all client state
  window.location.assign(`/login?next=${next}`);
}

/**
 * The one axios instance for the whole app. Import it and call api.get/post/...
 *
 *  - request interceptor:  attaches `Authorization: Bearer <accessToken>`,
 *                          refreshing first if the token is about to expire
 *  - response interceptor: on 401, refreshes once and retries the request;
 *                          if that fails, clears the session and goes to /login
 */
export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: env.apiTimeoutMs,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const isAuthCall = NO_REFRESH_PATHS.some((path) =>
    config.url?.startsWith(path),
  );
  let token = tokenStorage.getAccessToken();

  if (
    !isAuthCall &&
    tokenStorage.getRefreshToken() &&
    isTokenExpired(token, env.refreshLeewaySeconds)
  ) {
    token = (await refreshTokens()) ?? undefined;
  }

  if (token && !isAuthCall) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthCall = NO_REFRESH_PATHS.some((path) =>
      original?.url?.startsWith(path),
    );

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      isAuthCall
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    const newToken = await refreshTokens();

    if (!newToken) {
      tokenStorage.clear();
      redirectToLogin();
      return Promise.reject(error);
    }

    original.headers.set("Authorization", `Bearer ${newToken}`);
    return api(original);
  },
);
