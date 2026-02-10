import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('Login Page', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should login successfully with valid credentials',
    { tag: ['@smoke', '@gui', '@critical'] },
    async ({ loginPage }) => {
      await loginPage.login('tomsmith', 'SuperSecretPassword!');
      await loginPage.expectSuccessMessage();
      await loginPage.expectLogoutButtonVisible();
    },
  );

  test('should show error with invalid username',
    { tag: ['@regression', '@gui'] },
    async ({ loginPage }) => {
      await loginPage.login('invaliduser', 'SuperSecretPassword!');
      await loginPage.expectErrorMessage();
    },
  );

  test('should show error with invalid password',
    { tag: ['@regression', '@gui'] },
    async ({ loginPage }) => {
      await loginPage.login('tomsmith', 'wrongpassword');
      await loginPage.expectErrorMessage();
    },
  );

  test('should logout after successful login',
    { tag: ['@smoke', '@gui', '@critical'] },
    async ({ loginPage }) => {
      await loginPage.login('tomsmith', 'SuperSecretPassword!');
      await loginPage.expectSuccessMessage();
      await loginPage.logout();
      await expect(loginPage.loginButton).toBeVisible();
    },
  );

  test('should display all login form elements',
    { tag: ['@regression', '@gui'] },
    async ({ loginPage }) => {
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    },
  );
});
