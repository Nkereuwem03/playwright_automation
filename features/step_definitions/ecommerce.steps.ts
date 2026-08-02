import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import type { ICustomWorld } from "../support/world";

const getRequiredEnv = (key: string): string => {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`${key} is not configured`);
  }
  return value;
};

Given(
  "I login to the ecommerce application",
  { timeout: 100 * 1000 },
  async function (this: ICustomWorld) {
    const email = getRequiredEnv("TEST_EMAIL");
    const password = getRequiredEnv("TEST_PASSWORD");
    const loginURL = getRequiredEnv("LOGIN_URL");

    await this.page.goto(loginURL, { waitUntil: "domcontentloaded" });
    await this.page.getByPlaceholder("email@example.com").fill(email);
    await this.page.getByPlaceholder("enter your passsword").fill(password);
    await this.page.getByRole("button", { name: "Login" }).click();
    await expect(this.page.locator(".card-body").first()).toBeVisible({ timeout: 15000 });
  },
);

When(
  "I add {string} to cart",
  { timeout: 100 * 1000 },
  async function (this: ICustomWorld, productName: string) {
    await this.page
      .locator(".card-body")
      .filter({ hasText: productName })
      .getByRole("button", { name: " Add To Cart" })
      .click();
  },
);

Then(
  "verify {string} is displayed in the cart",
  { timeout: 100 * 1000 },
  async function (this: ICustomWorld, productName: string) {
    await this.page.locator('[routerlink="/dashboard/cart"]').click();
    await expect(this.page.locator(".cartSection h3")).toContainText(productName, {
      timeout: 15000,
    });
  },
);

When(
  "I select country {string} and place the order",
  { timeout: 100 * 1000 },
  async function (this: ICustomWorld, country: string) {
    await this.page
      .locator(".infoWrap")
      .filter({ hasText: "Buy Now" })
      .getByRole("button", { name: "Buy Now" })
      .click();

    await expect(this.page.locator(".user__name label")).toContainText(getRequiredEnv("TEST_EMAIL"), {
      timeout: 15000,
    });

    await this.page
      .locator('[placeholder="Select Country"]')
      .pressSequentially(country, { delay: 100 });
    await this.page.locator(".ta-results").first().waitFor();
    await this.page
      .locator(".ta-results button")
      .filter({ hasText: country })
      .last()
      .click();
    await expect(this.page.locator('[placeholder="Select Country"]')).toHaveValue(country, {
      timeout: 10000,
    });
    await this.page.locator(".action__submit").click();

    await expect(this.page.locator(".hero-primary")).toContainText("Thankyou for the order.", {
      timeout: 10000,
    });
  },
);

Then(
  "verify the order is present in the order history page",
  { timeout: 100 * 1000 },
  async function (this: ICustomWorld) {
    const orderId = (await this.page.locator(".em-spacer-1 .ng-star-inserted").first().textContent())?.trim() ?? "";
    const cleanOrderId = orderId.replace(/[\s|]/g, "");

    if (!cleanOrderId) {
      throw new Error("Order ID was not found on the confirmation page");
    }

    await this.page.locator('button[routerlink="/dashboard/myorders"]').click();
    await this.page.locator("tr.ng-star-inserted").first().waitFor();

    await expect(this.page.locator("tr.ng-star-inserted").filter({ hasText: cleanOrderId })).toBeVisible();

    await this.page
      .locator("tr.ng-star-inserted")
      .filter({ hasText: cleanOrderId })
      .getByRole("button", { name: "View" })
      .click();

    await expect(this.page.getByText(cleanOrderId)).toBeVisible();
  },
);
