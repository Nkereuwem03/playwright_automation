import { expect, type Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class OrderConfirmationPage extends BasePage {
  readonly confirmationHeader: Locator;
  readonly orderIdLocator: Locator;
  readonly lineItems: Locator;
  readonly myOrdersButton: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.confirmationHeader = this.page.locator(".hero-primary");
    this.orderIdLocator = this.page.locator(".em-spacer-1 .ng-star-inserted");
    this.lineItems = this.page.locator(".line-item.ng-star-inserted");
    this.myOrdersButton = this.page.locator(
      'button[routerlink="/dashboard/myorders"]',
    );
    this.homeButton = this.page.getByRole("button", { name: "HOME" });
  }

  async waitForConfirmation() {
    await expect(this.confirmationHeader).toContainText(
      "Thankyou for the order.",
    );
  }

  async verifyItemInConfirmation(productName: string) {
    await expect(this.lineItems.filter({ hasText: productName })).toBeVisible();
  }

  async getOrderId(): Promise<string> {
    const rawOrderId = (await this.orderIdLocator.first().textContent()) ?? "";
    return rawOrderId.replace(/[\s|]/g, "");
  }

  async goToMyOrders() {
    await this.myOrdersButton.click();
  }

  async goHome() {
    await this.homeButton.click();
  }
}
