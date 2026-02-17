import path from 'node:path';

/**
 * Test environment config for Playwright
 * Uses ENV + <ENV>_URL (example: ENV=prod -> PROD_URL=...)
 */
export type TestEnv = {
  /** Environment name used for URL selection */
  name: string;
  /** Full origin used as Playwright baseURL */
  baseURL: string;
  /** Hostname part of baseURL (used for cookie domain) */
  hostname: string;
  /** Host part of baseURL (hostname + optional port) */
  host: string;
  /** True when baseURL uses https */
  isHttps: boolean;
  /** Storage state path used by Playwright (use.storageState) */
  storageStatePath: string;
};

function readEnvName(): string {
  return (process.env.ENV ?? process.env.E2E_ENV ?? '').trim();
}

function normalizeBaseURL(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

function safeFileToken(value: string): string {
  // Windows does not allow ':' in filenames
  return value.replace(/:/g, '_');
}

function envUrlKey(envName: string): string {
  return `${envName.trim().toUpperCase()}_URL`;
}

/**
 * Resolves environment config for the current test run
 * Uses <ENV>_URL, falls back to BASE_URL
 */
export function resolveTestEnv(): TestEnv {
  const envName = readEnvName();
  const urlKey = envName ? envUrlKey(envName) : '';
  const fromEnvUrl = envName ? process.env[urlKey] : undefined;
  const fromBaseUrl = process.env.BASE_URL;

  const baseURLRaw = normalizeBaseURL((fromEnvUrl ?? fromBaseUrl ?? '').toString());
  if (!baseURLRaw) {
    if (!envName) {
      throw new Error(
        'Missing ENV. Set ENV and matching <ENV>_URL or set BASE_URL.'
      );
    }
    throw new Error(`Missing ${urlKey}. Set ${urlKey} or set BASE_URL.`);
  }

  let url: URL;
  try {
    url = new URL(baseURLRaw);
  } catch {
    throw new Error(`Invalid URL "${baseURLRaw}". Expected a full URL`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Invalid URL "${baseURLRaw}". Expected http(s) protocol.`);
  }

  const baseURL = url.origin;
  const host = url.host;
  const hostname = url.hostname;
  const isHttps = url.protocol === 'https:';

  const storageStatePath = path.join(
    process.cwd(),
    'playwright',
    '.auth',
    `state.${safeFileToken(host)}.json`
  );

  const name = envName || 'custom';
  return { name, baseURL, hostname, host, isHttps, storageStatePath };
}
