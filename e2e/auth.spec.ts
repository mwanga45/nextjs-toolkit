import { test, expect, type Page } from "@playwright/test";

// The frontend only decodes tokens, so an unsigned JWT is enough for e2e.
function token(expiresIn: number) {
  const b64 = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: "none" })}.${b64({ sub: "e2e-user", role: "user", exp: now + expiresIn })}.sig`;
}

async function mockBackend(page: Page) {
  const body = JSON.stringify({
    success: true,
    message: "OK",
    data: { accessToken: token(300), refreshToken: token(86400) },
  });
  for (const path of ["**/auth/login", "**/auth/register"]) {
    await page.route(path, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body }),
    );
  }
  await page.route("**/auth/logout", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, message: "OK" }),
    }),
  );
}

test("register and reach the dashboard", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/register");
  await page.getByLabel("Name").fill("Test User");
  await page.getByLabel("Email").fill("demo@example.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("login redirects to a validated next path and can sign out", async ({
  page,
}) => {
  await mockBackend(page);
  await page.goto("/login?next=/dashboard");
  await page.getByLabel("Email").fill("demo@example.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("dashboard redirects anonymous visitors", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});
