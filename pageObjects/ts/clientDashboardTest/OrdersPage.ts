import { expect, type Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class OrdersPage extends BasePage {
  readonly orderRows: Locator;
  readonly orderDetailHeader: Locator;
  readonly addressBlocks: Locator;

  constructor(page: Page) {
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

  async verifyOrderExists(orderId: string) {
    await expect(this.orderRows.filter({ hasText: orderId })).toBeVisible();
  }

  async viewOrder(orderId: string) {
    await this.orderRows
      .filter({ hasText: orderId })
      .getByRole("button", { name: "View" })
      .click();
  }

  async verifyOrderDetail(orderId: string, productName: string, country: string) {
    await expect(this.orderDetailHeader).toBeVisible();
    await expect(this.page.getByText(orderId)).toBeVisible();
    await expect(this.page.getByText(productName)).toBeVisible();
    await expect(this.page.getByText(`Country - ${country}`)).toHaveCount(2);
    await expect(this.addressBlocks.first().getByText(country)).toBeVisible();
    await expect(this.addressBlocks.last().getByText(country)).toBeVisible();
  }
}
