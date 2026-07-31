import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  setDefaultTimeout,
} from "@cucumber/cucumber";
import { chromium, Browser } from "@playwright/test";
import { ICustomWorld } from "./world";
import { config } from "./config";

// Set global Cucumber timeout to 60 seconds (browser launch can be slow)
setDefaultTimeout(60_000);

let sharedBrowser: Browser;

BeforeAll(async function () {
  try {
    sharedBrowser = await chromium.launch({
      headless: config.headless,
      slowMo: config.slowMo,
    });
  } catch (error) {
    console.error("Failed to launch browser:", error);
    throw error;
  }
});

Before(async function (this: ICustomWorld) {
  this.context = await sharedBrowser.newContext({
    viewport: config.viewport,
  });
  this.page = await this.context.newPage();
});

After(async function (this: ICustomWorld) {
  if (this.page) await this.page.close();
  if (this.context) await this.context.close();
});

AfterAll(async function () {
  if (sharedBrowser) await sharedBrowser.close();
});
