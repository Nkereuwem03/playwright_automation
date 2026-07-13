import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.productCard = this.page.locator(".card-body");
  }

  async waitForProducts() {
    await expect(this.productCard.first()).toBeVisible();
  }

  async addToCart(productName) {
    await this.productCard
      .filter({ hasText: productName })
      .getByRole("button", { name: " Add To Cart" })
      .click();
  }
}
