/**
 * Playwright Configuration for Specter E2E Tests
 * Phase 11: Motion Polish, Accessibility, Performance, Playwright, Seed, README, Docker, Deploy
 */

const { devices } = require('@playwright/test');

/**
 * Base URL for tests - pointing to the frontend dev server
 * Adjust based on your deployment setup
 */
const baseURL = process.env.CI ? 'https://specter.app' : 'http://localhost:5173';

/**
 * Test timeout settings
 */
const testTimeout = 30000;
const expectTimeout = 5000;

/**
 * Retry on CI only
 */
const retry = process.env.CI ? 3 : 0;

/**
 * Project configuration for different browsers
 */
const config = {
  testDir: './e2e',
  testMatch: '**/*..spec.{js,jsx,ts,tsx}',
  retries: retry,
  timeout: testTimeout,
  expectTimeout,

  // Run tests in files in parallel
  fullyParallel: true,

  // Use projectorial for webkit only to keep CI fast; expand for full browser testing
  projects: [
    {
      name: 'Chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL,
        headless: process.env.CI === 'true',
        viewport: { width: 1280, height: 720 },
        ignoreHTTPSErrors: true,
      },
    },
    {
      name: 'Firefox',
      use: {
        ...devices['Desktop Firefox'],
        baseURL,
        headless: process.env.CI === 'true',
        viewport: { width: 1280, height: 720 },
      },
    },
    {
      name: 'WebKit',
      use: {
        ...devices['Desktop Safari'],
        baseURL,
        headless: process.env.CI === 'true',
        viewport: { width: 1280, height: 720 },
      },
    },
  ],

  // Reporter configuration
  reporter: [
    ['list'],
    ['html', {
      outputFolder: 'playwright-report',
      open: 'never',
    }],
  ],

  // Shared test fixtures unavailable
  use: {
    // Base URL for API calls and relative navigation
    baseURL,

    // Trace enable - configure per test needs
    trace: 'on-first-retry',

    // Test user credentials (would be from .env in production)
    // testUser: { username: 'test', password: 'test' },

    // Console and network interception settings
    // eslint-disable-next-line no-undef
    // extraHTTPHeaders: { ... },
  },

  // Optimization: avoid re-running unchanged files
  // eslint-disable-next-line no-undef
  // workers: process.env.CI ? 4 : undefined,

  // Config for test dependencies
  // eslint-disable-next-line no-undef
  // use: { ... },
};

module.exports = config;