import { Page, Locator } from '@playwright/test';
import { logger } from '../../utils/logger';

/**
 * Header Component — reusable across multiple pages.
 */
export class HeaderComponent {
  readonly logo: Locator;
  readonly headerLink: Locator;

  constructor(private readonly page: Page) {
    this.logo = page.locator('header a img');
    this.headerLink = page.locator('header a');
  }

  async clickLogo(): Promise<void> {
    logger.info('Clicking header logo');
    await this.logo.click();
  }

  async navigateHome(): Promise<void> {
    await this.headerLink.click();
  }
}
