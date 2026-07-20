import { expect, type  Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class CartPage extends BasePage {
  readonly cartNavLink: Locator;
  readonly cartItemCard: Locator;
  readonly cartItemName: Locator;
  
  constructor(page: Page) {
    super(page);
    this.cartNavLink = this.page.locator('[routerlink="/dashboard/cart"]');
    this.cartItemCard = this.page.locator(".infoWrap");
    this.cartItemName = this.page.locator(".cartSection h3");
  }

  async goToCartPage() {
    await this.cartNavLink.click();
  }

  async waitForCartItems() {
    await expect(this.cartItemCard.first()).toBeVisible();
  }

  async verifyItemInCart(productName: string) {
    await expect(this.cartItemName).toContainText(productName);
  }

  async clickBuyNow(productName: string) {
    await this.cartItemCard
      .filter({ hasText: productName })
      .getByRole("button", { name: "Buy Now" })
      .click();
  }
}
