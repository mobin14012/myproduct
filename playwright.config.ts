import { defineConfig, devices } from '@playwright/test';

const path = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const baseURL = `http://127.0.0.1:3210${path}/`;
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'android', use: { ...devices['Pixel 7'], channel } },
    { name: 'iphone-viewport', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', channel } },
  ],
  webServer: { command: 'npm start', url: baseURL, env: { PORT: '3210' } },
});
