import { test as base, Page } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { CheckboxesPage } from '../pages/checkboxes.page';
import { HeaderComponent } from '../pages/components/header.component';
import { ApiClient } from '../api/api-client';
import { PostsApi } from '../api/endpoints/posts.api';
import { UsersApi } from '../api/endpoints/users.api';
import { ENV_CONFIG } from '../config/env.config';
import { logger } from '../utils/logger';

/**
 * Custom test fixtures — extend Playwright's built-in `test` with
 * page objects, API clients, and components so every test gets
 * ready-to-use, strongly-typed helpers via destructuring.
 *
 * @example
 *   test('example', async ({ homePage, loginPage }) => {
 *     await homePage.navigate();
 *   });
 */

/* ─── Fixture type declarations ─── */
type CustomFixtures = {
  /* Page Objects */
  homePage: HomePage;
  loginPage: LoginPage;
  checkboxesPage: CheckboxesPage;

  /* Components */
  header: HeaderComponent;

  /* API */
  apiClient: ApiClient;
  postsApi: PostsApi;
  usersApi: UsersApi;

  /* Helpers */
  loggedInPage: Page;
};

export const test = base.extend<CustomFixtures>({
  /* ─── Page Objects ─── */
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  checkboxesPage: async ({ page }, use) => {
    await use(new CheckboxesPage(page));
  },

  /* ─── Components ─── */
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },

  /* ─── API Client ─── */
  apiClient: async ({ request }, use) => {
    const client = new ApiClient(request, ENV_CONFIG.apiBaseUrl);
    await use(client);
  },

  postsApi: async ({ apiClient }, use) => {
    await use(new PostsApi(apiClient));
  },

  usersApi: async ({ apiClient }, use) => {
    await use(new UsersApi(apiClient));
  },

  /* ─── Pre-authenticated page (example) ─── */
  loggedInPage: async ({ browser }, use) => {
    // This is a placeholder — in a real project, load stored auth state:
    // const context = await browser.newContext({ storageState: './src/data/auth/admin.json' });
    const context = await browser.newContext();
    const page = await context.newPage();
    logger.info('Created logged-in page context');
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
