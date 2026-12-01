import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  workers: 1,
  use: {
    baseURL: "http://localhost:3100",
    channel: process.env.BROWSER_CHANNEL ?? "msedge",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: {
    command: "node tests/serve.mjs",
    timeout: 240_000,
    url: "http://localhost:3100",
    env: {
      NEXT_DIST_DIR: ".next-test",
      SITE: "reem-island",
      SITE_URL: "http://localhost:3100",
      // Google's public test key.
      NEXT_PUBLIC_RECAPTCHA_SITE_KEY: "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI",
    },
  },
});
