import BasePage from "./BasePage.js";

export default class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput = this.page.locator("#userEmail");
    this.passwordInput = this.page.locator("#userPassword");
    this.loginButton = this.page.locator("#login");
  }

  async validLogin(url, email, password) {
    await this.loadPage(url);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
