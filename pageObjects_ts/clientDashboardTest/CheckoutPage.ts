import { expect, type Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class CheckoutPage extends BasePage {
  readonly checkoutHeader: Locator;
  readonly userEmailLabel: Locator;
  readonly countryInput: Locator;
  readonly countryDropdown: Locator;
  readonly countryOptions: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.checkoutHeader = this.page.locator(".payment__title").first();
    this.userEmailLabel = this.page.locator(".user__name label");
    this.countryInput = this.page.locator('[placeholder="Select Country"]');
    this.countryDropdown = this.page.locator(".ta-results");
    this.countryOptions = this.page.locator(".ta-results button");
    this.placeOrderButton = this.page.locator(".action__submit");
  }

  async selectCountry(country: string) {
    await this.waitForVisible(this.countryInput);
    await this.countryInput.click();
    await this.countryInput.pressSequentially(country, { delay: 100 });
    await this.countryDropdown.filter({ hasText: country }).click();
  }

  async placeOrder() {
    await this.waitForVisible(this.placeOrderButton);

    const backdrop = this.page.locator(".ta-backdrop").first();
    if (await backdrop.isVisible().catch(() => false)) {
      await backdrop
        .waitFor({ state: "hidden", timeout: 10000 })
        .catch(() => {});
    }

    const nameOnCard = this.page.locator('input[placeholder="Name on Card"]');
    const cvvCode = this.page.locator('input[placeholder="CVV Code"]');

    if (await nameOnCard.isVisible().catch(() => false)) {
      await nameOnCard.fill("Test User");
    }

    if (await cvvCode.isVisible().catch(() => false)) {
      await cvvCode.fill("123");
    }

    await this.placeOrderButton.scrollIntoViewIfNeeded();
    await this.placeOrderButton.click({ force: true });
  }
}
