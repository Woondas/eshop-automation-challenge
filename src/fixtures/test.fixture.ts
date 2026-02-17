import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ProductsPage } from '../pages/products.page';

/**
 * Custom fixtures used by tests in this project
 */
type EshopFixtures = {
  productsPage: ProductsPage;
  loginPage: LoginPage;
};

/**
 * Extended playwright test with preopened ProductsPage
 */
export const test = base.extend<EshopFixtures>({
  productsPage: async ({ page }, use) => {
    const productsPage = new ProductsPage(page);
    await productsPage.goto();
    await page.waitForLoadState('load');
    await use(productsPage);
  },
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await page.waitForLoadState('load');
    await use(loginPage);
  }
});

export { expect };
