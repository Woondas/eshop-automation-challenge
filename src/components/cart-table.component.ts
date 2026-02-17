import { expect, type Locator, type Page } from '@playwright/test';
import type { SelectedProduct } from '../types/product';
import { exactTextRegex } from '../utils/regex';

/**
 * Encapsulates cart table assertions
 */
export class CartTableComponent {
  /**
   * Creates a cart table component bound to the current page
   */
  constructor(private readonly page: Page) {}

  /**
   * Root locator for the cart table
   */
  get root(): Locator {
    // Prefer the known id, but fall back to "the table that contains cart rows"
    return this.page.locator('#cart_info_table, table:has(td.cart_description)').first();
  }

  /**
   * Ensures cart table is visible
   */
  async expectVisible(): Promise<void> {
    await expect(this.root, 'Cart table should be visible.').toBeVisible();
  }

  /**
   * Finds the table row for a product by exact product name
   */
  private rowByProductName(productName: string): Locator {
    const productLink = this.root
      .getByRole('link', { name: exactTextRegex(productName) })
      .first();

    // Use XPath to walk up to the owning table row (CSS can't select parents)
    return productLink.locator('xpath=ancestor::tr[1]');
  }

  /**
   * Verifies one product row: name row exists, image matches, and price matches
   */
  async expectProduct(product: SelectedProduct): Promise<void> {
    const row = this.rowByProductName(product.name);
    await expect(row, `Cart row for "${product.name}" should be visible.`).toBeVisible();

    const image = row.locator('img.product_image, td.cart_product img').first();
    await image.scrollIntoViewIfNeeded();
    await expect(image, `Cart image for "${product.name}" should be visible.`).toBeVisible();

    const cartImageSrc = await image.getAttribute('src');
    expect(cartImageSrc, `Cart image for "${product.name}" should have a src.`).toBeTruthy();
    const cartImagePath = new URL(cartImageSrc!, this.page.url()).pathname;
    expect(cartImagePath, `Cart image for "${product.name}" should match expected image path.`).toBe(
      product.imagePath
    );

    const price = row.locator('td.cart_price p').first();
    await expect(price, `Cart price for "${product.name}" should match.`).toHaveText(
      exactTextRegex(product.price)
    );
  }

  /**
   * Verifies all given products are present in the cart table
   */
  async expectProducts(products: readonly SelectedProduct[]): Promise<void> {
    await this.expectVisible();

    for (const product of products) {
      await this.expectProduct(product);
    }
  }
}
