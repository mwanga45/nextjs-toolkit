import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  use: { baseURL: "http://127.0.0.1:3000", trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      "NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000 bun run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
  },
});
