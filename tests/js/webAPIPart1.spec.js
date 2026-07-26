import { test, expect, request } from "@playwright/test";
import APIUtils from "../../utils/api/APIUtils.js";

const BASE_URL = process.env.RAHULSHETTY_BASE_URL;
const USER_EMAIL = process.env.TEST_EMAIL;
const USER_PASSWORD = process.env.TEST_PASSWORD;
const ORDER_PAYLOAD = {
  orders: [
    { country: "Nigeria", productOrderedId: "6960ea76c941646b7a8b3dd5" },
    { country: "Nigeria", productOrderedId: "6960eac0c941646b7a8b3e68" },
  ],
};
let token;
let orderId;

test.beforeAll(async () => {
  const apiContext = await request.newContext();
  const apiUtils = new APIUtils(apiContext, expect);
  token = await apiUtils.getToken(
    `${BASE_URL}/api/ecom/auth/login`,
    USER_EMAIL,
    USER_PASSWORD,
  );
  orderId = await apiUtils.createOrder(
    `${BASE_URL}/api/ecom/order/create-order`,
    token,
    ORDER_PAYLOAD,
  );
});

test("client dashboard webAPI 1", async ({ page }) => {
  await page.addInitScript((value) => {
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto(`${BASE_URL}/client/#/dashboard/dash`);

  await page.locator('button[routerlink="/dashboard/myorders"]').click();

  await page.locator("tr.ng-star-inserted").first().waitFor();
  await expect(
    page.locator("tr.ng-star-inserted").filter({ hasText: orderId[0] }),
  ).toBeVisible();
  await page
    .locator("tr.ng-star-inserted")
    .filter({ hasText: orderId[0] })
    .getByRole("button", { name: "View" })
    .click();

  await expect(page.getByText("Thank you for Shopping With Us")).toBeVisible();
  await expect(page.getByText(orderId[0])).toBeVisible();
  await expect(
    page.getByText(`Country - ${ORDER_PAYLOAD.orders[0].country}`),
  ).toHaveCount(2);
  const billingAddress = page.locator(".address").first();
  const deliveryAddress = page.locator(".address").last();

  await expect(
    billingAddress.getByText(ORDER_PAYLOAD.orders[0].country),
  ).toBeVisible();
  await expect(
    deliveryAddress.getByText(ORDER_PAYLOAD.orders[0].country),
  ).toBeVisible();

  await page.getByRole("button", { name: "HOME" }).click();
  console.log("Closing client dashboard test");
});
