import { expect, type Locator } from '@playwright/test';
import { escapeRegExp } from '../utils/regex';

/**
 * Encapsulates a single product card in the product grid
 */
export class ProductCardComponent {
  /**
   * Creates a product card wrapper for a specific card root locator
   */
  constructor(private readonly root: Locator) {}

  /**
   * Product image element
   */
  get image(): Locator {
    return this.root.locator('.productinfo img').first();
  }

  /**
   * Product price element
   */
  get price(): Locator {
    return this.root.locator('.productinfo h2').first();
  }

  /**
   * Visible "Add to cart" button
   */
  get addToCartButton(): Locator {
    // Prefer the visible button (overlay can show on hover)
    return this.root.locator('a.add-to-cart:visible').first();
  }

  /**
   * "View Product" link for this card
   */
  get viewProductLink(): Locator {
    return this.root.locator('.choose a', { hasText: /view product/i }).first();
  }

  /**
   * Verifies that product name and image are visible in listing
   */
  async expectVisible(productName: string): Promise<void> {
    const productNameRegex = new RegExp(`^\\s*${escapeRegExp(productName)}\\s*$`, 'i');
    const name = this.root.locator('.productinfo p', { hasText: productNameRegex }).first();

    await name.scrollIntoViewIfNeeded();
    await expect(name, `Missing product "${productName}" in category listing.`).toBeVisible();

    await this.image.scrollIntoViewIfNeeded();
    await expect(this.image, `Missing product image for "${productName}" in category listing.`).toBeVisible();
  }

  /**
   * Returns the product image src value
   */
  async getImageSrc(): Promise<string> {
    await this.image.scrollIntoViewIfNeeded();
    await expect(this.image, 'Product image should be visible.').toBeVisible();

    const src = await this.image.getAttribute('src');
    return (src ?? '').trim();
  }

  /**
   * Returns normalized price text from the card
   */
  async getPriceText(): Promise<string> {
    await this.price.scrollIntoViewIfNeeded();
    await expect(this.price, 'Product price should be visible.').toBeVisible();

    const text = await this.price.textContent();
    return (text ?? '').replace(/\\s+/g, ' ').trim();
  }
}
