import { expect, type Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class ProductPage extends BasePage {
  readonly productCard: Locator;

  constructor(page: Page) {
    super(page);
    this.productCard = this.page.locator(".card-body");
  }

  async waitForProducts() {
    await expect(this.productCard.first()).toBeVisible();
  }

  async addToCart(productName: string) {
    await this.productCard
      .filter({ hasText: productName })
      .getByRole("button", { name: " Add To Cart" })
      .click();
  }
}
