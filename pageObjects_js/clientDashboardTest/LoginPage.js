import BasePage from "./BasePage.js";

export default class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput = this.page.locator("#userEmail");
    this.passwordInput = this.page.locator("#userPassword");
    this.loginButton = this.page.locator("#login");
  }

  async login(url, email, password) {
    await this.loadPage(url);
    await this.waitForVisible(this.emailInput);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();

    await this.page.waitForLoadState("domcontentloaded", { timeout: 15000 });
    await this.page.waitForTimeout(2000);
    await this.page.locator("body").waitFor({ state: "visible", timeout: 15000 });
  }
}
