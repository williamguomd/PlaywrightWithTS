import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Login Page — the-internet.herokuapp.com/login
 */
export class LoginPage extends BasePage {
  readonly url = '/login';

  /* ─── Locators ─── */
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly flashMessage: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('button[type="submit"]');
    this.flashMessage = page.locator('#flash');
    this.logoutButton = page.locator('a[href="/logout"]');
  }

  /* ─── Actions ─── */

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  /* ─── Assertions ─── */

  async expectSuccessMessage(): Promise<void> {
    await expect(this.flashMessage).toHaveText(/You logged into a secure area!/);
  }

  async expectErrorMessage(): Promise<void> {
    await expect(this.flashMessage).toHaveText(/Your username is invalid!|Your password is invalid!/);
  }

  async expectLogoutButtonVisible(): Promise<void> {
    await expect(this.logoutButton).toBeVisible();
  }
}
