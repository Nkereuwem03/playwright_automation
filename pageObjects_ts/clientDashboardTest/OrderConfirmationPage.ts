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
    this.confirmationHeader = this.page.getByText(/thank.?you/i).first();
    this.orderIdLocator = this.page.locator(".em-spacer-1 .ng-star-inserted");
    this.lineItems = this.page.locator(".line-item.ng-star-inserted");
    this.myOrdersButton = this.page.locator(
      'button[routerlink="/dashboard/myorders"]',
    );
    this.homeButton = this.page.getByRole("button", { name: "HOME" });
  }

  async getOrderId(): Promise<string> {
    const rawOrderId = (await this.orderIdLocator.first().textContent()) ?? "";
    return rawOrderId.replace(/[\s|]/g, "");
  }

  async expectProductVisible(productName: string) {
    await expect(
      this.page.getByText(productName, { exact: false }),
    ).toBeVisible();
  }

  async goToMyOrders() {
    await this.myOrdersButton.click();
  }

  async goHome() {
    await this.homeButton.click();
  }
}
