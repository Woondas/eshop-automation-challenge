import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { loadDotEnv } from './src/utils/dotenv';
import { resolveTestEnv } from './src/config/test-env';

// Allow local .env to control ENV/PROD_URL/STAGING_URL
loadDotEnv(path.join(process.cwd(), '.env'));
const env = resolveTestEnv();

export default defineConfig({
  globalSetup: './src/global-setup.ts',
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    storageState: env.storageStatePath,
    baseURL: env.baseURL,
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
