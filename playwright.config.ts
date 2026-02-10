import { defineConfig, devices } from '@playwright/test';
import { ENV_CONFIG } from './src/config/env.config';

/**
 * Playwright Configuration
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  /* ─── Test directory ─── */
  testDir: './tests',

  /* ─── Parallel execution ─── */
  fullyParallel: true,
  workers: process.env.CI ? 2 : ENV_CONFIG.workers,

  /* ─── Retries ─── */
  retries: process.env.CI ? 2 : 1,

  /* ─── Fail the build on CI if you accidentally left test.only in source ─── */
  forbidOnly: !!process.env.CI,

  /* ─── Reporters ─── */
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['github'], ['list']]
    : [['html', { open: 'on-failure' }], ['list']],

  /* ─── Timeouts ─── */
  timeout: ENV_CONFIG.timeouts.default,
  expect: { timeout: 10_000 },

  /* ─── Global setup / teardown ─── */
  globalSetup: require.resolve('./global-setup'),
  globalTeardown: require.resolve('./global-teardown'),

  /* ─── Shared settings for all projects ─── */
  use: {
    baseURL: ENV_CONFIG.baseUrl,
    actionTimeout: ENV_CONFIG.timeouts.action,
    navigationTimeout: ENV_CONFIG.timeouts.default,

    /* Collect trace on first retry */
    trace: ENV_CONFIG.reporting.enableTrace ? 'on-first-retry' : 'off',

    /* Capture video on failure */
    video: ENV_CONFIG.reporting.enableVideo ? 'on-first-retry' : 'off',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Extra HTTP headers (e.g. for API auth) */
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
  },

  /* ─── Projects ─── */
  projects: [
    /* ---------- GUI Tests ---------- */
    {
      name: 'gui-chromium',
      testDir: './tests/gui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'gui-firefox',
      testDir: './tests/gui',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'gui-webkit',
      testDir: './tests/gui',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'gui-mobile-chrome',
      testDir: './tests/gui',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'gui-mobile-safari',
      testDir: './tests/gui',
      use: { ...devices['iPhone 13'] },
    },

    /* ---------- Video Performance Tests ---------- */
    {
      name: 'video-performance',
      testDir: './tests/gui',
      testMatch: /video-.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        /* Video tests need longer timeouts for stream loading */
        actionTimeout: 30_000,
        navigationTimeout: 30_000,
      },
      /* No retries for performance tests — retries skew measurements */
      retries: 0,
    },

    /* ---------- API Tests ---------- */
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: ENV_CONFIG.apiBaseUrl,
        /* API tests don't need a browser */
        extraHTTPHeaders: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },
  ],

  /* ─── Web server (optional — spin up a local dev server before tests) ─── */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://127.0.0.1:3000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120_000,
  // },
});
