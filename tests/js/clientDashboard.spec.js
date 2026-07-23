import { customTest } from "../../utils/clientDashboardTestData/testBase.js";
import { test, expect } from "@playwright/test";
import POManagerPage from "../../pageObjects/js/clientDashboardTest/POManagerPage.js";
import orderData from "../../utils/clientDashboardTestData/orderData.json" with { type: "json" };

// test.describe.configure({mode: 'parallel'})
for (const [i, { LOGIN_URL, EMAIL, PASSWORD, PRODUCT_NAME, COUNTRY }] of orderData.entries()) {
  test(`${EMAIL} - ${PRODUCT_NAME} - client dashboard - full purchase flow - ${i + 1}`, async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    const poManager = new POManagerPage(page);
    const loginPage = poManager.loginPage()
    const productPage = poManager.productPage()
    const cartPage = poManager.cartPage()
    const checkoutPage = poManager.checkoutPage()
    const orderConfirmationPage = poManager.orderConfirmationPage()
    const ordersPage = poManager.ordersPage()

    // Login
    await loginPage.validLogin(LOGIN_URL, EMAIL, PASSWORD);

    // Add product to cart
    await expect(productPage.productCard.first()).toBeVisible();
    await productPage.addToCart(PRODUCT_NAME);

    // Go to cart and proceed to checkout 
    await cartPage.goToCartPage();
    await expect(cartPage.cartItemCard.first()).toBeVisible();
    await expect(cartPage.cartItemName).toContainText(PRODUCT_NAME);
    await cartPage.clickBuyNow(PRODUCT_NAME);

    // Complete checkout
    await expect(checkoutPage.checkoutHeader).toBeVisible();
    await expect(checkoutPage.userEmailLabel).toContainText(EMAIL);
    await checkoutPage.selectCountry(country);
    await expect(checkoutPage.countryInput).toHaveValue(COUNTRY);
    await checkoutPage.placeOrder();  
  
    // Verify order confirmation
    await expect(orderConfirmationPage.confirmationHeader).toContainText(
      "Thank you for the order.",
    );
    await expect(orderConfirmationPage.lineItems.filter({ hasText: PRODUCT_NAME })).toBeVisible();
    const orderId = await orderConfirmationPage.getOrderId();
    console.log("Order ID:", orderId);
    await orderConfirmationPage.goToMyOrders();

    // Verify in My Orders
    await expect(poManager.ordersPage().orderRows.first()).toBeVisible();
    await expect(poManager.ordersPage().orderRows.filter({ hasText: orderId })).toBeVisible();
    await ordersPage.viewOrder(orderId);

    await expect(ordersPage.orderDetailHeader).toBeVisible();
    await expect(ordersPage.page.getByText(orderId)).toBeVisible();
    await expect(ordersPage.page.getByText(PRODUCT_NAME)).toBeVisible();
    await expect(ordersPage.page.getByText(`Country - ${COUNTRY}`)).toHaveCount(2);
    await expect(ordersPage.addressBlocks.first().getByText(COUNTRY)).toBeVisible();
    await expect(ordersPage.addressBlocks.last().getByText(COUNTRY)).toBeVisible();

    // Go home
    await orderConfirmationPage.goHome();
  });
}

customTest("client dashboard - full purchase flow - with fixtures", async ({ browser, testData }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  const poManager = new POManagerPage(page);

  // Login
  await poManager.loginPage().validLogin(testData.LOGIN_URL, testData.EMAIL, testData.PASSWORD);

  // Add product to cart
  await expect(poManager.productPage().productCard.first()).toBeVisible();
  await poManager.productPage().addToCart(testData.PRODUCT_NAME);

  // Go to cart and proceed to checkout 
  await poManager.cartPage().goToCartPage();
  await expect(poManager.cartPage().cartItemCard.first()).toBeVisible();
  await expect(poManager.cartPage().cartItemName).toContainText(productName);
  await poManager.cartPage().clickBuyNow(PRODUCT_NAME);

  // Complete checkout
  await expect(poManager.checkoutPage().checkoutHeader).toBeVisible();
  await expect(poManager.checkoutPage().userEmailLabel).toContainText(EMAIL);
  await poManager.checkoutPage().selectCountry(country);
  await expect(poManager.checkoutPage().countryInput).toHaveValue(COUNTRY);
  await poManager.checkoutPage().placeOrder(); 

  // Verify order confirmation
  await poManager.orderConfirmationPage().waitForConfirmation();
  await poManager.orderConfirmationPage().verifyItemInConfirmation(testData.PRODUCT_NAME);
  const orderId = await poManager.orderConfirmationPage().getOrderId();
  console.log("Order ID:", orderId);

  // Verify in My Orders
  await poManager.orderConfirmationPage().goToMyOrders();
  await poManager.ordersPage().waitForOrders();
  await poManager.ordersPage().verifyOrderExists(orderId);
  await poManager.ordersPage().viewOrder(orderId);
  await poManager.ordersPage().verifyOrderDetail(orderId, testData.PRODUCT_NAME, testData.COUNTRY);

  // Go home
  await poManager.orderConfirmationPage().goHome();
});