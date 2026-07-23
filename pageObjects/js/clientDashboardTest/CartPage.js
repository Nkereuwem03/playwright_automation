import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.cartNavLink = this.page.locator('[routerlink="/dashboard/cart"]');
    this.cartItemCard = this.page.locator(".infoWrap");
    this.cartItemName = this.page.locator(".cartSection h3");
  }

  async goToCartPage() {
    await this.cartNavLink.click();
  }

  async clickBuyNow(productName) {
    await this.cartItemCard
      .filter({ hasText: productName })
      .getByRole("button", { name: "Buy Now" })
      .click();
  }
}
