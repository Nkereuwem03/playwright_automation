import { type Page } from '@playwright/test';

export default class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async loadPage(url: string) {
    await this.page.goto(url);
  }

  async waitForURL(url: string) {
    await this.page.waitForURL(url);
  }
}
