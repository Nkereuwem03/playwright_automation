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
const fakePayloadOrders = { data: [], message: "No Orders", };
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

test("network test", async ({ page }) => {
  console.log("Starting client dashboard test");

  await page.addInitScript((value) => {
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto(`${BASE_URL}/client/`);

  await page.route(
    "https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*",
    async (route) => {
      const response = await page.request.fetch(route.request())
      // intercepting response and modifying it to return a custom response
      let modifiedResponse = fakePayloadOrders;
      // let modifiedResponse = {
      //   status: 200,
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify(fakePayloadOrders),
      // };
      await route.fulfill({
        response,
        body: JSON.stringify(modifiedResponse),
      });
      // await route.continue();
    },
  );

  await page.locator('button[routerlink="/dashboard/myorders"]').click();
  await page.waitForResponse(
    "https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*",
    // "https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/6a32f87317ee3e78bae885c2",
  );
  await expect(page.locator(".mt-4.ng-star-inserted")).toContainText(
    " You have No Orders to show at this time.",
  );
});
