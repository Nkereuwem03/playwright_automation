import { customTest } from "../../utils/clientDashboardTestData/testBase";
import { test } from "@playwright/test";
import POManagerPage from "../../pageObjects/ts/clientDashboardTest/POManagerPage";
import orderData from "../../utils/clientDashboardTestData/orderData.json" with { type: "json" };

const email = process.env.TEST_EMAIL!;
const password = process.env.TEST_PASSWORD!;

// test.describe.configure({mode: 'parallel'})
for (const [i, { LOGIN_URL, PRODUCT_NAME, COUNTRY }] of orderData.entries()) {
  test(`${email} - ${PRODUCT_NAME} - client dashboard - full purchase flow - ${i + 1}`, async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    const poManager = new POManagerPage(page);

    // Login
    await poManager.loginPage().validLogin(LOGIN_URL, email, password);

    // Add product to cart
    await poManager.productPage().waitForProducts();
    await poManager.productPage().addToCart(PRODUCT_NAME);

    // Go to cart and proceed to checkout
    await poManager.cartPage().goToCartPage();
    await poManager.cartPage().waitForCartItems();
    await poManager.cartPage().verifyItemInCart(PRODUCT_NAME);
    await poManager.cartPage().clickBuyNow(PRODUCT_NAME);

    // Complete checkout
    await poManager.checkoutPage().placeOrder(email, COUNTRY);

    // Verify order confirmation
    await poManager.orderConfirmationPage().waitForConfirmation();
    await poManager
      .orderConfirmationPage()
      .verifyItemInConfirmation(PRODUCT_NAME);
    const orderId = await poManager.orderConfirmationPage().getOrderId();
    console.log("Order ID:", orderId);

    // Verify in My Orders
    await poManager.orderConfirmationPage().goToMyOrders();
    await poManager.ordersPage().waitForOrders();
    await poManager.ordersPage().verifyOrderExists(orderId);
    await poManager.ordersPage().viewOrder(orderId);
    await poManager
      .ordersPage()
      .verifyOrderDetail(orderId, PRODUCT_NAME, COUNTRY);

    // Go home
    await poManager.orderConfirmationPage().goHome();
  });
}

customTest(
  "client dashboard - full purchase flow - with fixtures",
  async ({ browser, testData }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    const poManager = new POManagerPage(page);

    // Login
    await poManager.loginPage().validLogin(testData.LOGIN_URL, email, password);

    // Add product to cart
    await poManager.productPage().waitForProducts();
    await poManager.productPage().addToCart(testData.PRODUCT_NAME);

    // Go to cart and proceed to checkout
    await poManager.cartPage().goToCartPage();
    await poManager.cartPage().waitForCartItems();
    await poManager.cartPage().verifyItemInCart(testData.PRODUCT_NAME);
    await poManager.cartPage().clickBuyNow(testData.PRODUCT_NAME);

    // Complete checkout
    await poManager.checkoutPage().placeOrder(email, testData.COUNTRY);

    // Verify order confirmation
    await poManager.orderConfirmationPage().waitForConfirmation();
    await poManager
      .orderConfirmationPage()
      .verifyItemInConfirmation(testData.PRODUCT_NAME);
    const orderId = await poManager.orderConfirmationPage().getOrderId();
    console.log("Order ID:", orderId);

    // Verify in My Orders
    await poManager.orderConfirmationPage().goToMyOrders();
    await poManager.ordersPage().waitForOrders();
    await poManager.ordersPage().verifyOrderExists(orderId);
    await poManager.ordersPage().viewOrder(orderId);
    await poManager
      .ordersPage()
      .verifyOrderDetail(orderId, testData.PRODUCT_NAME, testData.COUNTRY);

    // Go home
    await poManager.orderConfirmationPage().goHome();
  },
);
