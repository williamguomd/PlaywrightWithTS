import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('Home Page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigate();
  });

  test('should display the heading "Welcome to the-internet"',
    { tag: ['@smoke', '@gui'] },
    async ({ homePage }) => {
      await homePage.expectHeadingVisible();
      await homePage.expectHeadingText('Welcome to the-internet');
    },
  );

  test('should display available example links',
    { tag: ['@smoke', '@gui'] },
    async ({ homePage }) => {
      await homePage.expectExamplesVisible();
      const count = await homePage.getExampleCount();
      expect(count).toBeGreaterThan(0);
    },
  );

  test('should navigate to the Form Authentication page',
    { tag: ['@regression', '@gui'] },
    async ({ homePage, page }) => {
      await homePage.clickExample('Form Authentication');
      await expect(page).toHaveURL(/\/login/);
    },
  );

  test('should navigate to the Checkboxes page',
    { tag: ['@regression', '@gui'] },
    async ({ homePage, page }) => {
      await homePage.clickExample('Checkboxes');
      await expect(page).toHaveURL(/\/checkboxes/);
    },
  );
});
