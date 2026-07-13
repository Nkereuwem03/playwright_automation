import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    this.checkoutHeader = this.page.locator(".payment__title").first();
    this.userEmailLabel = this.page.locator(".user__name label");
    this.countryInput = this.page.locator('[placeholder="Select Country"]');
    this.countryDropdown = this.page.locator(".ta-results");
    this.countryOptions = this.page.locator(".ta-results button");
    this.placeOrderButton = this.page.locator(".action__submit");
  }

  async waitForCheckoutPage() {
    await expect(this.checkoutHeader).toBeVisible();
  }

  async verifyUserEmail(email) {
    await expect(this.userEmailLabel).toContainText(email);
  }

  async selectCountry(country) {
    await this.countryInput.pressSequentially(country, { delay: 100 });
    await expect(this.countryDropdown.first()).toBeVisible();
    await this.countryOptions.filter({ hasText: country }).click();
    await expect(this.countryInput).toHaveValue(country);
  }

  async placeOrder(email, country) {
    await this.waitForCheckoutPage();
    await this.verifyUserEmail(email);
    await this.selectCountry(country);
    await this.placeOrderButton.click();
  }
}
