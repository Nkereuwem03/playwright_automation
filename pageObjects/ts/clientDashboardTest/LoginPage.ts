import { type Locator, type Page } from "@playwright/test";
import BasePage from "./BasePage.js";


export default class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = this.page.locator("#userEmail");
    this.passwordInput = this.page.locator("#userPassword");
    this.loginButton = this.page.locator("#login");
  }

  async validLogin(url: string, email: string, password: string) {
    await this.loadPage(url);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
