import { Page, expect } from '@playwright/test';
import { logger } from '../utils/logger';
import { WaitHelpers } from '../utils/wait-helpers';

/**
 * BasePage — every Page Object extends this.
 *
 * Design principle: DON'T wrap Playwright APIs that already have great
 * ergonomics (click, fill, expect). Only add methods here if they:
 *   1. Encapsulate navigation logic (URL + wait strategy)
 *   2. Provide genuinely reusable cross-page behaviour
 *   3. Need custom logic beyond a single Playwright call
 *
 * Page Objects should use Playwright's locator API directly:
 *   await this.submitButton.click();        // not this.click(this.submitButton)
 *   await expect(this.heading).toBeVisible(); // not this.expectElementVisible(...)
 */
export abstract class BasePage {
  protected readonly waitHelpers: WaitHelpers;

  constructor(protected readonly page: Page) {
    this.waitHelpers = new WaitHelpers(page);
  }

  /* ─── Navigation ─── */

  /** Each page must declare its URL path. */
  abstract readonly url: string;

  /** Navigate to this page's URL. */
  async navigate(): Promise<void> {
    logger.info(`Navigating to ${this.url}`);
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded' });
  }

  /** Navigate and wait for all async requests to settle (SPA-friendly). */
  async navigateAndWaitForLoad(): Promise<void> {
    await this.navigate();
    await this.waitHelpers.waitForNetworkIdle();
  }

  /* ─── Page-level assertions ─── */

  /** Assert we're on this page by checking the URL. */
  async expectToBeOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(this.url));
  }

  /* ─── Screenshots ─── */

  /** Take a full-page screenshot with a consistent path. */
  async takeScreenshot(name: string): Promise<Buffer> {
    logger.info(`Taking screenshot: ${name}`);
    return this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }
}
