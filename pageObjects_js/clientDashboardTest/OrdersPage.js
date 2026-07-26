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

  async viewOrder(orderId) {
    await this.orderRows
      .filter({ hasText: orderId })
      .getByRole("button", { name: "View" })
      .click();
  }
}
