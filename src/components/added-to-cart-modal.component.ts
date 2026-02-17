import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Added to cart confirmation modal shown
 */
export class AddedToCartModalComponent {
  /**
   * Creates the modal component bound to the current page
   */
  constructor(private readonly page: Page) {}

  /**
   * Root element of the modal dialog
   */
  get root(): Locator {
    return this.page.locator('.modal-dialog.modal-confirm').first();
  }

  /**
   * Continue shopping button that closes the modal
   */
  get continueShoppingButton(): Locator {
    return this.root.getByRole('button', { name: /continue shopping/i }).first();
  }

  /**
   * Ensures the modal is visible
   */
  async expectVisible(): Promise<void> {
    await expect(this.root, 'Added-to-cart dialog should be visible.').toBeVisible();
  }

  /**
   * Clicks continue shopping and waits for the modal to close
   */
  async continueShopping(): Promise<void> {
    await this.expectVisible();
    await expect(this.continueShoppingButton, 'Continue Shopping button should be visible.').toBeVisible();
    await this.continueShoppingButton.click();
    await expect(this.root, 'Added-to-cart dialog should be closed after continuing shopping.').toBeHidden();
  }
}

