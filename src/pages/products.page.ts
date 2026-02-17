import { expect, type Page } from '@playwright/test';
import { ROUTES } from '../common/routes';
import { AddedToCartModalComponent } from '../components/added-to-cart-modal.component';
import { ProductGridComponent } from '../components/product-grid.component';
import type { SelectedProduct } from '../types/product';
import { pickRandomUnique, randomIntInclusive } from '../utils/random';
import { getListItemsFromYaml } from '../utils/yaml';
import { BasePage } from './base.page';
import { CartPage } from './cart.page';

/**
 * Page object for `/products`
 * Handles category navigation, product selection and cart transitions
 */
export class ProductsPage extends BasePage {
  readonly grid: ProductGridComponent;
  readonly addedToCartModal: AddedToCartModalComponent;

  /**
   * Creates a products page object and its child components
   */
  constructor(page: Page) {
    super(page);
    this.grid = new ProductGridComponent(page);
    this.addedToCartModal = new AddedToCartModalComponent(page);
  }

  /**
   * Opens products page and verifies base UI is ready
   */
  async goto(): Promise<void> {
    await this.page.goto(ROUTES.products, { waitUntil: 'domcontentloaded' });
    await expect(this.page).toHaveURL(new RegExp(`${ROUTES.products}$`, 'i'));
    await this.grid.expectVisible();
  }

  /**
   * Verifies that all listed products are visible in product grid
   */
  async expectProductsVisible(productNames: readonly string[]): Promise<void> {
    await this.grid.expectVisible();

    for (const productName of productNames) {
      const card = this.grid.cardByName(productName);
      await card.expectVisible(productName);
    }
  }

  /**
   * Reads product names from YAML and verifies they are visible
   */
  async expectProductsFromYaml(yamlPath: string): Promise<void> {
    const productNames = getListItemsFromYaml(yamlPath);
    await this.expectProductsVisible(productNames);
  }

  /**
   * Opens cart page
   * Optionally waits for expected cart image responses before assertions
   */
  async gotoCart(options?: { waitForImagesOf?: readonly SelectedProduct[] }): Promise<CartPage> {
    const imagePaths = (options?.waitForImagesOf ?? [])
      .map((product) => product.imagePath)
      .filter((value): value is string => Boolean(value));

    const uniquePaths = [...new Set(imagePaths)];

    const imageResponsePromises = uniquePaths.map((expectedPath) =>
      this.page.waitForResponse(
        (response) => {
          if (response.request().resourceType() !== 'image') return false;
          if (response.status() >= 400) return false;
          if (!response.request().frame().url().includes(ROUTES.cart)) return false;
          try {
            return new URL(response.url()).pathname === expectedPath;
          } catch {
            return false;
          }
        },
        { timeout: 30_000 }
      )
    );

    await this.page.goto(ROUTES.cart, { waitUntil: 'domcontentloaded' });
    if (imageResponsePromises.length) {
      await Promise.all(imageResponsePromises);
    }
    const cartPage = new CartPage(this.page);
    await cartPage.expectLoaded();
    return cartPage;
  }

  /**
   * Adds one product to cart and returns captured data used for cart checks
   */
  async addProductToCart(productName: string): Promise<SelectedProduct> {
    const card = this.grid.cardByName(productName);
    await card.expectVisible(productName);
    const price = await card.getPriceText();
    const imageSrc = await card.getImageSrc();
    if (!imageSrc) {
      throw new Error(`Could not read image src for "${productName}".`);
    }
    const imagePath = new URL(imageSrc, this.page.url()).pathname;

    await card.addToCartButton.scrollIntoViewIfNeeded();
    await expect(card.addToCartButton, `Add to cart button for "${productName}" should be visible.`).toBeVisible();
    await card.addToCartButton.click();
    await this.addedToCartModal.continueShopping();

    return { name: productName, price, imagePath };
  }

  /**
   * Adds multiple products to cart in sequence
   */
  async addProductsToCart(productNames: readonly string[]): Promise<SelectedProduct[]> {
    const result: SelectedProduct[] = [];
    for (const productName of productNames) {
      result.push(await this.addProductToCart(productName));
    }
    return result;
  }

  /**
   * Picks random unique product names from YAML
   */
  pickRandomProductsFromYaml(yamlPath: string): string[] {
    const productNames = getListItemsFromYaml(yamlPath);
    const randomCount = randomIntInclusive(1, productNames.length);
    return pickRandomUnique(productNames, randomCount);
  }

  /**
   * Picks random products from YAML and adds them to cart
   */
  async addRandomProductsFromYaml(yamlPath: string): Promise<SelectedProduct[]> {
    const selectedProducts = this.pickRandomProductsFromYaml(yamlPath);
    return await this.addProductsToCart(selectedProducts);
  }
}
