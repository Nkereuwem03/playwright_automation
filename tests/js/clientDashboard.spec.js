import { customTest } from "../../utils/clientDashboardTestData/testBase.js";
import { test, expect } from "@playwright/test";
import POManagerPage from "../../pageObjects_js/clientDashboardTest/POManagerPage.js";
import orderData from "../../utils/clientDashboardTestData/orderData.json" with { type: "json" };

const email = process.env.TEST_EMAIL
const password = process.env.TEST_PASSWORD

test.describe.configure({ mode: 'serial' })

let loginPage, productPage, cartPage, checkoutPage, orderConfirmationPage, ordersPage;
let poManager;

async function performPurchaseFlow({
  loginUrl,
  productName,
  country,
  confirmationHeaderAssertion,
}) {
  // Login
  await loginPage.login(loginUrl, email, password);

  // Add product to cart
  await expect(productPage.productCard.first()).toBeVisible();
  await productPage.addToCart(productName);

  // Go to cart and proceed to checkout
  await cartPage.goToCartPage();
  await expect(cartPage.cartItemCard.first()).toBeVisible();
  await expect(cartPage.cartItemName).toContainText(productName);
  await cartPage.clickBuyNow(productName);

  // Complete checkout
  await expect(checkoutPage.checkoutHeader).toBeVisible();
  await expect(checkoutPage.userEmailLabel).toContainText(email);
  await checkoutPage.selectCountry(country);
  await expect(checkoutPage.countryInput).toHaveValue(/niger/i);
  await checkoutPage.placeOrder();

  // Verify order confirmation
  await confirmationHeaderAssertion(orderConfirmationPage.confirmationHeader);
  await expect(orderConfirmationPage.lineItems.filter({ hasText: productName })).toBeVisible();
  const orderId = await orderConfirmationPage.getOrderId();
  console.log("Order ID:", orderId);
  await orderConfirmationPage.goToMyOrders();

  // Verify in My Orders
  await expect(poManager.ordersPage().orderRows.first()).toBeVisible();
  await expect(poManager.ordersPage().orderRows.filter({ hasText: orderId })).toBeVisible();
  await ordersPage.viewOrder(orderId);

  await expect(ordersPage.orderDetailHeader).toBeVisible();
  await expect(ordersPage.page.getByText(orderId)).toBeVisible();
  await expect(ordersPage.page.getByText(productName)).toBeVisible();
  await expect(ordersPage.page.getByText(`Country - ${country}`)).toHaveCount(2);
  await expect(ordersPage.addressBlocks.first().getByText(country)).toBeVisible();
  await expect(ordersPage.addressBlocks.last().getByText(country)).toBeVisible();

  // Go home
  await orderConfirmationPage.goHome();
}

test.beforeEach(async ({ page }) => {
  poManager = new POManagerPage(page);
  loginPage = poManager.loginPage();
  productPage = poManager.productPage();
  cartPage = poManager.cartPage();
  checkoutPage = poManager.checkoutPage();
  orderConfirmationPage = poManager.orderConfirmationPage();
  ordersPage = poManager.ordersPage();
})

for (const [i, { LOGIN_URL, PRODUCT_NAME, COUNTRY }] of orderData.entries()) {
  test(`${email} - ${PRODUCT_NAME} - client dashboard - full purchase flow - ${i + 1}`, async () => {
    await performPurchaseFlow({
      loginUrl: LOGIN_URL,
      productName: PRODUCT_NAME,
      country: COUNTRY,
      confirmationHeaderAssertion: async (header) => {
        await expect(header).toBeVisible({ timeout: 10000 });
      },
    });
  });
}

customTest("client dashboard - full purchase flow - with fixtures", async ({ testData }) => {
  await performPurchaseFlow({
    loginUrl: testData.LOGIN_URL,
    productName: testData.PRODUCT_NAME,
    country: testData.COUNTRY,
    confirmationHeaderAssertion: async (header) => {
      await expect(header).toContainText("Thankyou for the order.".trim());
    },
  });
});