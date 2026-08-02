import { expect, type Locator, type Page } from "@playwright/test";

export default class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async loadPage(url: string) {
    await this.page.goto(url, { waitUntil: "domcontentloaded" });
  }

  async waitForURL(url: string, timeout = 15000) {
    await this.page.waitForURL(url, { timeout });
  }

  async waitForVisible(locator: Locator, timeout = 15000) {
    await locator.waitFor({ state: "visible", timeout });
  }

  async expectText(locator: Locator, text: string | RegExp, timeout = 15000) {
    await expect(locator).toContainText(text, { timeout });
  }
}
