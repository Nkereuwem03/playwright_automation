import { test, expect, request } from "@playwright/test";
import APIUtils from "../../utils/api/APIUtils.js";

const RAHULSHETTY_BASE_URL = process.env.RAHULSHETTY_BASE_URL;
const baseURL = `${RAHULSHETTY_BASE_URL}/client`;
const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

const item = process.env.PRODUCT_NAME;
const country = process.env.COUNTRY;

let token;

test.beforeAll(async () => {
  const apiContext = await request.newContext();
  const apiUtils = new APIUtils(apiContext, expect);
  token = await apiUtils.getToken(
    `${RAHULSHETTY_BASE_URL}/api/ecom/auth/login`,
    email,
    password,
  );
});

test("client dashboard webAPI 2", async ({ page }) => {
  // Inject auth token via API (no browser context needed for setup)
  await page.addInitScript((value) => {
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto(baseURL);

  const products = page.locator(".card-body");
  const cartItems = page.locator(".infoWrap");

  // Wait for products to load and find the specific one
  await products.first().waitFor();

  // Cleaner way to find and click the specific item without manual loops
  await products
    .filter({ hasText: item })
    .getByRole("button", { name: " Add To Cart" })
    .click();

  await page.locator('[routerlink="/dashboard/cart"]').click();

  // Wait for cart and verify item presence
  await cartItems.first().waitFor();
  await expect(page.locator(".cartSection h3")).toContainText(item);
  await cartItems
    .filter({ hasText: item })
    .getByRole("button", { name: "Buy Now" })
    .click();

  await expect(page.locator(".user__name label")).toContainText(email);
  await page
    .locator('[placeholder="Select Country"]')
    .pressSequentially(country, { delay: 100 });
  await page.locator(".ta-results").first().waitFor();
  await expect(page.locator(".ta-results button")).toContainText(country);
  await page.locator(".ta-results button").filter({ hasText: country }).click();
  await expect(page.locator('[placeholder="Select Country"]')).toHaveValue(
    country,
  );
  await page.locator(".action__submit").click();

  await expect(page.locator(".hero-primary")).toContainText(
    " Thankyou for the order. ",
  );
  await expect(
    page.locator(".line-item.ng-star-inserted").filter({ hasText: item }),
  ).toBeVisible();
  const orderId = await page
    .locator(".em-spacer-1 .ng-star-inserted")
    .first()
    .textContent();
  const cleanOrderId = orderId.replace(/[\s|]/g, "");
  console.log("Clean Order ID:", cleanOrderId);
  await page.locator('button[routerlink="/dashboard/myorders"]').click();

  await page.locator("tr.ng-star-inserted").first().waitFor();
  await expect(
    page.locator("tr.ng-star-inserted").filter({ hasText: cleanOrderId }),
  ).toBeVisible();
  await page
    .locator("tr.ng-star-inserted")
    .filter({ hasText: cleanOrderId })
    .getByRole("button", { name: "View" })
    .click();

  await expect(page.getByText("Thank you for Shopping With Us")).toBeVisible();
  await expect(page.getByText(cleanOrderId)).toBeVisible();
  await expect(page.getByText(item)).toBeVisible();
  await expect(page.getByText("Country - Nigeria")).toHaveCount(2);
  const billingAddress = page.locator(".address").first();
  const deliveryAddress = page.locator(".address").last();

  await expect(billingAddress.getByText("Nigeria")).toBeVisible();
  await expect(deliveryAddress.getByText("Nigeria")).toBeVisible();

  await page.getByRole("button", { name: "HOME" }).click();
});
