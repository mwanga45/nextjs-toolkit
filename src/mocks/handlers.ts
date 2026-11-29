import { http, HttpResponse } from "msw";
import { makeToken } from "@/test/jwt";

const tokens = () => ({
  accessToken: makeToken({}, 300),
  refreshToken: makeToken({ type: "refresh" }, 60 * 60 * 24 * 7),
});

const ok = <T>(data?: T, message = "OK") =>
  HttpResponse.json({ success: true, message, data });

export const handlers = [
  http.post("*/auth/login", () => ok(tokens())),
  http.post("*/auth/register", () => ok(tokens())),
  http.post("*/auth/refresh", () => ok(tokens())),
  http.post("*/auth/logout", () => ok()),
  http.post("*/auth/forgot-password", () => ok()),
  http.post("*/auth/reset-password", () => ok()),
  http.post("*/auth/verify-email", () => ok()),
  http.get("*/me", ({ request }) =>
    request.headers.get("authorization")
      ? ok({
          id: "test-user",
          email: "demo@example.com",
          name: "Demo User",
          role: "user",
        })
      : HttpResponse.json(
          { success: false, message: "Unauthorized" },
          { status: 401 },
        ),
  ),
];
