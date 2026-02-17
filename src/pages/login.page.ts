import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { ROUTES } from '../common/routes';
import { exactTextRegex } from '../utils/regex';
import { BasePage } from './base.page';

/**
 * Page object for login
 */
export class LoginPage extends BasePage {
  /**
   * Creates a login page object
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Login section root, scopes locators away from the signup form
   */
  get loginSection(): Locator {
    return this.page.locator('.login-form').first();
  }

  /**
   * Login to your account - heading
   */
  get heading(): Locator {
    return this.loginSection.getByRole('heading', { name: /login to your account/i }).first();
  }

  /**
   * Email input for login
   */
  get emailInput(): Locator {
    return this.loginSection.locator('input[data-qa="login-email"]').first();
  }

  /**
   * Password input for login
   */
  get passwordInput(): Locator {
    return this.loginSection.locator('input[data-qa="login-password"]').first();
  }

  /**
   * Login submit button
   */
  get loginButton(): Locator {
    // Prefer data-qa, fall back to button text
    return this.loginSection.locator('button[data-qa="login-button"], button:has-text("Login")').first();
  }

  /**
   * Error shown when credentials are invalid
   */
  get invalidCredentialsError(): Locator {
    return this.loginSection
      .locator('p', { hasText: exactTextRegex('Your email or password is incorrect!') })
      .first();
  }

  /**
   * Opens login page and verifies the login section is ready
   */
  async goto(): Promise<void> {
    await this.page.goto(ROUTES.login, { waitUntil: 'domcontentloaded' });
    await expect(this.page).toHaveURL(new RegExp(`${ROUTES.login}$`, 'i'));
    await this.expectVisible();
  }

  /**
   * Ensures the login form is visible
   */
  async expectVisible(): Promise<void> {
    await expect(this.loginSection, 'Login section should be visible.').toBeVisible();
    await expect(this.heading, '"Login to your account" should be visible.').toBeVisible();
    await expect(this.emailInput, 'Login email input should be visible.').toBeVisible();
    await expect(this.passwordInput, 'Login password input should be visible.').toBeVisible();
    await expect(this.loginButton, 'Login button should be visible.').toBeVisible();
  }

  /**
   * Ensures we stayed on the login page
   */
  async expectOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${ROUTES.login}$`, 'i'));
  }

  /**
   * Fills login email and password and clicks Login
   */
  async submitLogin(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Submits the login form and waits for the POST /login response
   * Useful for asserting status codes and making the test trace clearer
   */
  async submitLoginAndWaitForResponse(email: string, password: string): Promise<Response> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);

    const responsePromise = this.page.waitForResponse((response) => {
      const request = response.request();
      if (request.method() !== 'POST') return false;
      if (request.resourceType() !== 'document') return false;
      try {
        return new URL(response.url()).pathname === ROUTES.login;
      } catch {
        return false;
      }
    });

    await this.loginButton.click();
    return await responsePromise;
  }

  /**
   * Ensures the invalid credentials error is shown
   */
  async expectInvalidCredentialsError(): Promise<void> {
    await expect(
      this.invalidCredentialsError,
      'Invalid credentials error should be visible.'
    ).toBeVisible();
  }
}
