import { expect, type Page } from '@playwright/test';
import { ROUTES } from '../common/routes';
import { CartTableComponent } from '../components/cart-table.component';
import type { SelectedProduct } from '../types/product';
import { BasePage } from './base.page';

/**
 * Page object for view_cart
 */
export class CartPage extends BasePage {
  readonly table: CartTableComponent;

  /**
   * Creates a cart page object and table component
   */
  constructor(page: Page) {
    super(page);
    this.table = new CartTableComponent(page);
  }

  /**
   * Opens cart page and verifies it is loaded
   */
  async goto(): Promise<void> {
    await this.page.goto(ROUTES.cart, { waitUntil: 'domcontentloaded' });
    await this.expectLoaded();
  }

  /**
   * Verifies cart URL and table visibility
   */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${ROUTES.cart}$`, 'i'));
    await this.table.expectVisible();
  }

  /**
   * Verifies that all selected products are present in cart
   */
  async expectProductsInCart(products: readonly SelectedProduct[]): Promise<void> {
    await this.table.expectProducts(products);
  }
}
