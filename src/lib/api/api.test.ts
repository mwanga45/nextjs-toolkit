import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { server } from "@/mocks/server";
import { makeToken } from "@/test/jwt";
import { tokenStorage } from "@/lib/auth/token-storage";
import { api, handleApiError, request } from "@/lib/api";

const BASE = "http://localhost:3000/api";

beforeEach(() => {
  tokenStorage.clear();
});

describe("request()", () => {
  it("returns data on success", async () => {
    server.use(
      http.get(`${BASE}/thing`, () =>
        HttpResponse.json({ success: true, message: "ok", data: { id: 1 } }),
      ),
    );
    const result = await request<{ id: number }>(() => api.get("/thing"));
    expect(result).toEqual({ success: true, message: "ok", data: { id: 1 } });
  });

  it("maps HTTP errors through handleApiError", async () => {
    server.use(
      http.get(`${BASE}/thing`, () =>
        HttpResponse.json(
          { success: false, message: "Nope", errors: { a: ["bad"] } },
          { status: 422 },
        ),
      ),
    );
    const result = await request(() => api.get("/thing"));
    expect(result).toMatchObject({
      success: false,
      message: "Nope",
      status: 422,
      errors: { a: ["bad"] },
    });
  });

  it("handles non-axios errors", () => {
    expect(handleApiError(new Error("boom"))).toEqual({
      success: false,
      message: "boom",
    });
  });
});

describe("interceptors", () => {
  it("attaches the bearer token", async () => {
    tokenStorage.setTokens({
      accessToken: makeToken({}, 300),
      refreshToken: makeToken({}, 3600),
    });
    let header: string | null = null;
    server.use(
      http.get(`${BASE}/secure`, ({ request: req }) => {
        header = req.headers.get("authorization");
        return HttpResponse.json({ success: true, message: "ok" });
      }),
    );
    await api.get("/secure");
    expect(header).toBe(`Bearer ${tokenStorage.getAccessToken()}`);
  });

  it("refreshes once on 401 and retries", async () => {
    const stale = makeToken({ sub: "old-session" }, 300);
    tokenStorage.setTokens({
      accessToken: stale,
      refreshToken: makeToken({}, 3600),
    });
    let calls = 0;
    server.use(
      http.get(`${BASE}/secure`, ({ request: req }) => {
        calls += 1;
        return req.headers.get("authorization") === `Bearer ${stale}`
          ? HttpResponse.json(
              { success: false, message: "expired" },
              { status: 401 },
            )
          : HttpResponse.json({ success: true, message: "ok" });
      }),
    );
    const response = await api.get("/secure");
    expect(response.data.success).toBe(true);
    expect(calls).toBe(2);
    expect(tokenStorage.getAccessToken()).not.toBe(stale);
  });
});
