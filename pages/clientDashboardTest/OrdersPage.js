import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class OrdersPage extends BasePage {
  constructor(page) {
    super(page);
    this.orderRows = this.page.locator("tr.ng-star-inserted");
    this.orderDetailHeader = this.page.getByText(
      "Thank you for Shopping With Us",
    );
    this.addressBlocks = this.page.locator(".address");
  }

  async waitForOrders() {
    await expect(this.orderRows.first()).toBeVisible();
  }

  async verifyOrderExists(orderId) {
    await expect(this.orderRows.filter({ hasText: orderId })).toBeVisible();
  }

  async viewOrder(orderId) {
    await this.orderRows
      .filter({ hasText: orderId })
      .getByRole("button", { name: "View" })
      .click();
  }

  async verifyOrderDetail(orderId, productName, country) {
    await expect(this.orderDetailHeader).toBeVisible();
    await expect(this.page.getByText(orderId)).toBeVisible();
    await expect(this.page.getByText(productName)).toBeVisible();
    await expect(this.page.getByText(`Country - ${country}`)).toHaveCount(2);
    await expect(this.addressBlocks.first().getByText(country)).toBeVisible();
    await expect(this.addressBlocks.last().getByText(country)).toBeVisible();
  }
}
