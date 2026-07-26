export default class BasePage {
  constructor(page) {
    this.page = page;
  }

  async loadPage(url) {
    await this.page.goto(url);
  }

  async waitForURL(url) {
    await this.page.waitForURL(url);
  }
}
