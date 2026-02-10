import { test } from '../../src/fixtures/base.fixture';

test.describe('Checkboxes Page', () => {
  test.beforeEach(async ({ checkboxesPage }) => {
    await checkboxesPage.navigate();
  });

  test('should display two checkboxes',
    { tag: ['@smoke', '@gui'] },
    async ({ checkboxesPage }) => {
      await checkboxesPage.expectCheckboxCount(2);
    },
  );

  test('should have checkbox 2 checked by default',
    { tag: ['@smoke', '@gui'] },
    async ({ checkboxesPage }) => {
      await checkboxesPage.expectCheckboxUnchecked(0);
      await checkboxesPage.expectCheckboxChecked(1);
    },
  );

  test('should toggle checkbox 1 on',
    { tag: ['@regression', '@gui'] },
    async ({ checkboxesPage }) => {
      await checkboxesPage.toggleCheckbox(0);
      await checkboxesPage.expectCheckboxChecked(0);
    },
  );

  test('should toggle checkbox 2 off',
    { tag: ['@regression', '@gui'] },
    async ({ checkboxesPage }) => {
      await checkboxesPage.toggleCheckbox(1);
      await checkboxesPage.expectCheckboxUnchecked(1);
    },
  );

  test('should toggle both checkboxes',
    { tag: ['@regression', '@gui'] },
    async ({ checkboxesPage }) => {
      await checkboxesPage.toggleCheckbox(0);
      await checkboxesPage.toggleCheckbox(1);
      await checkboxesPage.expectCheckboxChecked(0);
      await checkboxesPage.expectCheckboxUnchecked(1);
    },
  );
});
