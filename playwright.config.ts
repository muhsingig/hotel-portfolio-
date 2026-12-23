import { defineConfig, devices } from '@playwright/test';
const gpu = { channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] };
export default defineConfig({
  testDir: 'tests/browser',
  timeout: 45_000,
  workers: 2,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4318', launchOptions: gpu },
  webServer: { command: 'node scripts/serve.mjs 4318', url: 'http://127.0.0.1:4318', reuseExistingServer: false },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, launchOptions: gpu } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 }, launchOptions: gpu } },
  ],
});
