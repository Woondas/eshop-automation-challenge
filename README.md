# Playwright E2E (TypeScript)

End-to-end tests for `automationexercise.com` using Playwright Test + TypeScript

See `TESTCASES.md` for the test flow and key decisions.

## Prerequisites

- Node.js 18+ (recommended)
- npm

## Install

```bash
npm install
npx playwright install
```

## Configure Environment

This project reads environment variables from a local `.env` file (no extra `dotenv` dependency).
Start from `.env.example` and create your own `.env`.

Required:

- `ENV` - environment label (example: `prod`, `staging`, `local`)
- `<ENV>_URL` - target URL for the selected environment (example: `PROD_URL`)

Example:

```ini
ENV=prod
PROD_URL=https://automationexercise.com
```

Optional (legacy override):

- `BASE_URL` - if set, it will be used as a fallback when `<ENV>_URL` is not set

### Cookie Consent (Optional)

If the site shows a consent dialog that blocks clicks, you can pre-seed consent cookies via:

```ini
FCCDCF=...
FCNEC=...
```

Those cookies are written into Playwright `storageState` during `globalSetup`.
If you do not provide them, storage state will contain no consent cookies.

## Run Tests

Run all tests:

```bash
npm test
```

## CI (GitHub Actions)

This repo includes a GitHub Actions workflow that:

- installs dependencies and Playwright (Chromium)
- runs all tests
- uploads `playwright-report/` and `test-results/` as artifacts

Where to find the report:

1. Open the workflow run in GitHub.
2. Download the `playwright-report` artifact.
3. Open `index.html` from the extracted folder.

Tip: add `FCCDCF` and `FCNEC` as repository secrets to keep consent dialogs from blocking CI runs
Also add `PROD_URL, STAGING_URL, LOCAL_URL ` secrets so CI can resolve the target URL
To switch targets, use `Actions - e2e - Run workflow` and pick `env` prod/staging/local

Run a single spec

```bash
npx playwright test tests/products.spec.ts
npx playwright test tests/cart.spec.ts
npx playwright test tests/login-invalid.spec.ts
```

UI mode:

```bash
npm run test:ui
```

## Reports / Traces

- HTML report is generated into `playwright-report/`
- Open it with:

```bash
npm run report
```

Trace collection is configured in `playwright.config.ts`.

## Notes

- Storage state is generated per target host under `playwright/.auth/` (filename includes the host).
- Base URL and cookie domains are derived from your configured target URL.
