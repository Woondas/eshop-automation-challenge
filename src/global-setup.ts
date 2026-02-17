import fs from 'node:fs';
import path from 'node:path';

import type { FullConfig } from '@playwright/test';
import { resolveTestEnv } from './config/test-env';
import { loadDotEnv } from './utils/dotenv';

/**
 * Returns true when a value is missing or still set to placeholder text
 */
function isPlaceholder(value?: string) {
  const v = value?.trim();
  return !v || v === '...';
}

/**
 * Creates a Playwright storage state file with consent cookies if provided
 */
export default async function globalSetup(_config: FullConfig) {
  loadDotEnv(path.join(process.cwd(), '.env'));

  const env = resolveTestEnv();
  const storageStatePath = env.storageStatePath;
  fs.mkdirSync(path.dirname(storageStatePath), { recursive: true });

  const FCCDCF = process.env.FCCDCF;
  const FCNEC = process.env.FCNEC;

  const cookies = [];
  if (!isPlaceholder(FCCDCF) && !isPlaceholder(FCNEC)) {
    cookies.push(
      {
        name: 'FCCDCF',
        value: FCCDCF!,
        domain: env.hostname,
        path: '/',
        expires: -1,
        httpOnly: false,
        secure: env.isHttps,
        sameSite: 'Lax'
      },
      {
        name: 'FCNEC',
        value: FCNEC!,
        domain: env.hostname,
        path: '/',
        expires: -1,
        httpOnly: false,
        secure: env.isHttps,
        sameSite: 'Lax'
      }
    );
  }

  const storageState = { cookies, origins: [] };
  fs.writeFileSync(storageStatePath, JSON.stringify(storageState, null, 2), 'utf8');
}
