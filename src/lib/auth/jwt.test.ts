import { describe, expect, it } from "vitest";
import { makeToken } from "@/test/jwt";
import { decodeToken, getTokenExpiry, isTokenExpired } from "./jwt";

describe("jwt helpers", () => {
  it("decodes claims", () => {
    const claims = decodeToken(makeToken({ sub: "42", role: "admin" }));
    expect(claims?.sub).toBe("42");
    expect(claims?.role).toBe("admin");
  });

  it("returns null for malformed tokens", () => {
    expect(decodeToken("nope")).toBeNull();
    expect(decodeToken("a.b.c")).toBeNull();
    expect(decodeToken(undefined)).toBeNull();
  });

  it("reads expiry and detects expiration", () => {
    const fresh = makeToken({}, 600);
    const stale = makeToken({}, -10);
    expect(getTokenExpiry(fresh)).toBeGreaterThan(Date.now() / 1000);
    expect(isTokenExpired(fresh)).toBe(false);
    expect(isTokenExpired(stale)).toBe(true);
    expect(isTokenExpired(makeToken({}, 20), 30)).toBe(true);
    expect(isTokenExpired(undefined)).toBe(true);
  });
});
