import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class OrderConfirmationPage extends BasePage {
  constructor(page) {
    super(page);
    this.confirmationHeader = this.page.getByText(/thank.?you/i).first();
    this.orderIdLocator = this.page.locator(".em-spacer-1 .ng-star-inserted");
    this.lineItems = this.page.locator(".line-item.ng-star-inserted");
    this.myOrdersButton = this.page.locator(
      'button[routerlink="/dashboard/myorders"]',
    );
    this.homeButton = this.page.getByRole("button", { name: "HOME" });
  }

  async getOrderId() {
    const rawOrderId = await this.orderIdLocator.first().textContent();
    return rawOrderId.replace(/[\s|]/g, "");
  }

  async expectProductVisible(productName) {
    await expect(this.page.getByText(productName, { exact: false })).toBeVisible();
  }

  async goToMyOrders() {
    await this.myOrdersButton.click();
  }

  async goHome() {
    await this.homeButton.click();
  }
}
