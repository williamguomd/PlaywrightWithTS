import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Home Page — the-internet.herokuapp.com landing page.
 */
export class HomePage extends BasePage {
  readonly url = '/';

  /* ─── Locators ─── */
  readonly heading: Locator;
  readonly subHeading: Locator;
  readonly availableExamples: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('h1.heading');
    this.subHeading = page.locator('h2');
    this.availableExamples = page.locator('#content ul li a');
  }

  /* ─── Actions ─── */

  async clickExample(name: string): Promise<void> {
    await this.page.locator('#content ul li a', { hasText: name }).click();
  }

  async getExampleCount(): Promise<number> {
    return this.availableExamples.count();
  }

  async getExampleLinks(): Promise<string[]> {
    return this.availableExamples.allTextContents();
  }

  /* ─── Assertions ─── */

  async expectHeadingVisible(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async expectHeadingText(expected: string | RegExp): Promise<void> {
    await expect(this.heading).toHaveText(expected);
  }

  async expectExamplesVisible(): Promise<void> {
    await expect(this.availableExamples.first()).toBeVisible();
  }
}
