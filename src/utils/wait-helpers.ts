import { Page } from '@playwright/test';

/**
 * Wait helpers for scenarios that Playwright's auto-waiting does NOT cover.
 *
 * NOTE: Playwright auto-waits on locator actions (click, fill, etc.) and
 * auto-retries on expect assertions (toBeVisible, toHaveText, etc.).
 * You do NOT need explicit waits for those — just use locators and expect().
 *
 * This file is ONLY for edge cases:
 *   - Waiting for network to settle after complex SPA navigations
 *   - Waiting for URL changes from async redirects
 *   - Retrying non-locator actions that may be flaky
 */
export class WaitHelpers {
  constructor(private readonly page: Page) {}

  /**
   * Wait for network to be idle (no pending requests for 500ms).
   * Useful after SPA navigations or form submissions that trigger
   * multiple async requests before the page is "ready".
   */
  async waitForNetworkIdle(timeout = 30_000): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Wait for URL to match a pattern.
   * Useful when a form submit or action triggers an async redirect
   * and you need to wait before interacting with the new page.
   */
  async waitForUrl(urlPattern: string | RegExp, timeout = 30_000): Promise<void> {
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Retry an arbitrary async action up to N times.
   * Useful for non-locator operations (e.g. API calls, file I/O,
   * database checks) where Playwright has no built-in retry.
   */
  async retryAction(action: () => Promise<void>, retries = 3, delayMs = 1000): Promise<void> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await action();
        return;
      } catch (error) {
        if (attempt === retries) throw error;
        await this.page.waitForTimeout(delayMs);
      }
    }
  }
}
