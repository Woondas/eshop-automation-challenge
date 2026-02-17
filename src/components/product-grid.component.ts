import { expect, type Locator, type Page } from '@playwright/test';
import { escapeRegExp } from '../utils/regex';
import { ProductCardComponent } from './product-card.component';

/**
 * Encapsulates the product listing grid
 */
export class ProductGridComponent {
  /**
   * Creates a product grid component bound to the current page
   */
  constructor(private readonly page: Page) {}

  /**
   * Root element of the products grid
   */
  get root(): Locator {
    return this.page.locator('.features_items').first();
  }

  /**
   * Ensures the product grid is visible
   */
  async expectVisible(): Promise<void> {
    await expect(this.root).toBeVisible();
  }

  /**
   * Returns a product card component by exact product name
   */
  cardByName(productName: string): ProductCardComponent {
    const productNameRegex = new RegExp(`^\\s*${escapeRegExp(productName)}\\s*$`, 'i');
    const name = this.root.locator('.productinfo p', { hasText: productNameRegex }).first();
    const cardRoot = name
      .locator('xpath=ancestor::div[contains(@class,"product-image-wrapper")]')
      .first();

    return new ProductCardComponent(cardRoot);
  }
}
