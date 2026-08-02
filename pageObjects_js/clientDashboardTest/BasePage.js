import { expect } from '@playwright/test';

export default class BasePage {
  constructor(page) {
    this.page = page;
  }

  async loadPage(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async waitForURL(url, timeout = 15000) {
    await this.page.waitForURL(url, { timeout });
  }

  async waitForVisible(locator, timeout = 15000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async expectText(locator, text, timeout = 15000) {
    await expect(locator).toContainText(text, { timeout });
  }
}
