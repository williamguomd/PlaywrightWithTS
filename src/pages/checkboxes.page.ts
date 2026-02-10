import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Checkboxes Page — the-internet.herokuapp.com/checkboxes
 */
export class CheckboxesPage extends BasePage {
  readonly url = '/checkboxes';

  /* ─── Locators ─── */
  readonly heading: Locator;
  readonly checkboxes: Locator;
  readonly checkbox1: Locator;
  readonly checkbox2: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('h3');
    this.checkboxes = page.locator('#checkboxes input[type="checkbox"]');
    this.checkbox1 = this.checkboxes.nth(0);
    this.checkbox2 = this.checkboxes.nth(1);
  }

  /* ─── Actions ─── */

  async toggleCheckbox(index: number): Promise<void> {
    await this.checkboxes.nth(index).click();
  }

  /* ─── Assertions ─── */

  async expectCheckboxChecked(index: number): Promise<void> {
    await expect(this.checkboxes.nth(index)).toBeChecked();
  }

  async expectCheckboxUnchecked(index: number): Promise<void> {
    await expect(this.checkboxes.nth(index)).not.toBeChecked();
  }

  async expectCheckboxCount(count: number): Promise<void> {
    await expect(this.checkboxes).toHaveCount(count);
  }
}
