import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  fullyParallel: false,
  use: { baseURL: "http://127.0.0.1:5178", headless: true, channel: "chrome" },
  webServer: {
    command: "npm run dev -- --port 5178",
    url: "http://127.0.0.1:5178",
    reuseExistingServer: true,
  },
  reporter: [["list"], ["html", { open: "never" }]],
});
