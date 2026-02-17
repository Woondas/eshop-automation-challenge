import type { Page } from '@playwright/test';

/**
 * Base class for all page objects
 * Holds shared playwright page instance
 */
export class BasePage {
  /**
   * Creates a new page object wrapper
   */
  constructor(protected readonly page: Page) {}
}
