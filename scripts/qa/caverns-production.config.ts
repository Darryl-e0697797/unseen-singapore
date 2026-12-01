import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '../../tests/browser',
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.UNSEEN_REVIEW_URL ?? 'http://127.0.0.1:3016',
    viewport: { width: 1440, height: 1000 },
    launchOptions: { channel: 'chrome' },
    screenshot: 'only-on-failure',
  },
});
