# Next Toolkit (frontend only)

A Next.js 16 frontend starter for any external REST API. It contains **no backend code**: no API routes, no server actions, no database, no secrets. All calls go from the browser to your API with axios, authenticated with JWTs.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind 4 · **axios** · TanStack Query · React Hook Form + Zod · Vitest + MSW · Playwright · Bun

## Quick start

```bash
bun install
cp .env.example .env     # set NEXT_PUBLIC_API_URL
bun run dev
```

## Writing an API function

Everything lives in `src/lib/api`. Import `api` (axios) and `handleApiError`:

```ts
import { api, handleApiError, type ApiResponse } from "@/lib/api";

export async function customerDetailsInfo(
  orderID: string,
): Promise<ApiResponse<CustomerOrderDetails>> {
  try {
    const response = await api.get(`/sales/order-info/${orderID}`);
    const resp = response.data;
    if (resp.data && resp.success) {
      return { message: resp.message, success: resp.success, data: resp.data };
    }
    return { message: resp.message, success: resp.success };
  } catch (error) {
    return handleApiError(error);
  }
}
```

Or the same thing in one line with `request`:

```ts
import { api, request } from "@/lib/api";

export const customerDetailsInfo = (orderID: string) =>
  request<CustomerOrderDetails>(() => api.get(`/sales/order-info/${orderID}`));
```

Expected backend envelope: `{ success: boolean, message: string, data?: T, errors?: Record<string, string[]> }` (see `src/lib/api/types.ts`).

## How JWT auth works

| Piece                         | What it does                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/auth/token-storage`  | Stores access + refresh tokens in cookies (readable by the proxy)                                                                                        |
| `src/lib/api/api.ts`          | Request interceptor adds `Authorization: Bearer`; on `401` refreshes once (single-flight) and retries; if refresh fails, clears tokens, goes to `/login` |
| `src/proxy.ts`                | Route guard (Next 16's name for `middleware`). Redirects signed-out visitors away from `/dashboard`, and signed-in users away from `/login`              |
| `src/providers/auth-provider` | `useAuth()` gives `user` (decoded from the token), `signOut()`                                                                                           |
| `src/lib/auth/jwt.ts`         | Decodes claims (`sub`, `role`, `exp`, optional `email`/`name`)                                                                                           |

**Security note:** the frontend can only _decode_ a JWT, never verify it. Your backend must verify the signature and enforce roles on every request. Route guards and `RoleGate` only shape the UI. Because the tokens are written by browser JS they are not `httpOnly`, so keep the CSP strict and avoid injecting untrusted HTML.

## Backend contract (auth)

| Endpoint                     | Body                        | Response `data`                  |
| ---------------------------- | --------------------------- | -------------------------------- |
| `POST /auth/login`           | `{ email, password }`       | `{ accessToken, refreshToken }`  |
| `POST /auth/register`        | `{ name, email, password }` | `{ accessToken, refreshToken }`  |
| `POST /auth/refresh`         | `{ refreshToken }`          | `{ accessToken, refreshToken? }` |
| `POST /auth/logout`          | none                        | none                             |
| `POST /auth/forgot-password` | `{ email }`                 | none                             |
| `POST /auth/reset-password`  | `{ token, password }`       | none                             |
| `POST /auth/verify-email`    | `{ token }`                 | none                             |
| `GET /me`                    | Bearer token                | `{ id, email, name?, role }`     |

All responses use the `{ success, message, data }` envelope. Paths are set in `src/config/constants.ts`.

## Scripts

`dev` · `build` · `start` · `lint` · `typecheck` · `test` · `test:e2e` · `api:types` (OpenAPI → types) · `env:check` · `docker:up`

## Environment

Only public variables exist (see `.env.example`). `NEXT_PUBLIC_*` values are baked in at build time, including in Docker (`build.args`).
