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

  async selectCountry(country) {
    await this.countryInput.pressSequentially(country, { delay: 100 });
    await this.countryOptions.filter({ hasText: country }).click();
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }
}
