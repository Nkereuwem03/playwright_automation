import { expect, type Page } from "@playwright/test";
import { customTest } from "../../utils/clientDashboardTestData/testBase";
import { test } from "@playwright/test";
import LoginPage from "../../pageObjects_ts/clientDashboardTest/LoginPage";
import ProductPage from "../../pageObjects_ts/clientDashboardTest/ProductPage";
import CartPage from "../../pageObjects_ts/clientDashboardTest/CartPage";
import CheckoutPage from "../../pageObjects_ts/clientDashboardTest/CheckoutPage";
import OrderConfirmationPage from "../../pageObjects_ts/clientDashboardTest/OrderConfirmationPage";
import OrdersPage from "../../pageObjects_ts/clientDashboardTest/OrdersPage";
import POManagerPage from "../../pageObjects_ts/clientDashboardTest/POManagerPage";
import orderData from "../../utils/clientDashboardTestData/orderData.json" with { type: "json" };

const email = process.env.TEST_EMAIL!;
const password = process.env.TEST_PASSWORD!;

test.describe.configure({ mode: "serial" });

let loginPage: LoginPage,
  productPage: ProductPage,
  cartPage: CartPage,
  checkoutPage: CheckoutPage,
  orderConfirmationPage: OrderConfirmationPage,
  ordersPage: OrdersPage;
let poManager: POManagerPage;

test.beforeEach(async ({ page }) => {
  poManager = new POManagerPage(page);
  loginPage = poManager.loginPage();
  productPage = poManager.productPage();
  cartPage = poManager.cartPage();
  checkoutPage = poManager.checkoutPage();
  orderConfirmationPage = poManager.orderConfirmationPage();
  ordersPage = poManager.ordersPage();
});

for (const [i, { LOGIN_URL, PRODUCT_NAME, COUNTRY }] of orderData.entries()) {
  test(`${email} - ${PRODUCT_NAME} - client dashboard - full purchase flow - ${i + 1}`, async ({
    browser,
  }) => {
    // Login
    await loginPage.login(LOGIN_URL, email, password);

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
    await expect(checkoutPage.userEmailLabel).toContainText(email);
    await checkoutPage.selectCountry(COUNTRY);
    await expect(checkoutPage.countryInput).toHaveValue(COUNTRY);
    await checkoutPage.placeOrder();

    // Verify order confirmation
    await expect(orderConfirmationPage.confirmationHeader).toContainText(
      "Thankyou for the order.".trim(),
    );
    await expect(
      orderConfirmationPage.lineItems.filter({ hasText: PRODUCT_NAME }),
    ).toBeVisible();
    const orderId = await orderConfirmationPage.getOrderId();
    console.log("Order ID:", orderId);
    await orderConfirmationPage.goToMyOrders();

    // Verify in My Orders
    await expect(poManager.ordersPage().orderRows.first()).toBeVisible();
    await expect(
      poManager.ordersPage().orderRows.filter({ hasText: orderId }),
    ).toBeVisible();
    await ordersPage.viewOrder(orderId);

    await expect(ordersPage.orderDetailHeader).toBeVisible();
    await expect(ordersPage.page.getByText(orderId)).toBeVisible();
    await expect(ordersPage.page.getByText(PRODUCT_NAME)).toBeVisible();
    await expect(ordersPage.page.getByText(`Country - ${COUNTRY}`)).toHaveCount(
      2,
    );
    await expect(
      ordersPage.addressBlocks.first().getByText(COUNTRY),
    ).toBeVisible();
    await expect(
      ordersPage.addressBlocks.last().getByText(COUNTRY),
    ).toBeVisible();

    // Go home
    await orderConfirmationPage.goHome();
  });
}

customTest(
  "client dashboard - full purchase flow - with fixtures",
  async ({ testData }) => {
    // Login
    await loginPage.login(testData.LOGIN_URL, email, password);

    // Add product to cart
    await expect(productPage.productCard.first()).toBeVisible();
    await productPage.addToCart(testData.PRODUCT_NAME);

    // Go to cart and proceed to checkout
    await cartPage.goToCartPage();
    await expect(cartPage.cartItemCard.first()).toBeVisible();
    await expect(cartPage.cartItemName).toContainText(testData.PRODUCT_NAME);
    await cartPage.clickBuyNow(testData.PRODUCT_NAME);

    // Complete checkout
    await expect(checkoutPage.checkoutHeader).toBeVisible();
    await expect(checkoutPage.userEmailLabel).toContainText(email);
    await checkoutPage.selectCountry(testData.COUNTRY);
    await expect(checkoutPage.countryInput).toHaveValue(testData.COUNTRY);
    await checkoutPage.placeOrder();

    // Verify order confirmation
    await expect(orderConfirmationPage.confirmationHeader).toContainText(
      "Thankyou for the order.".trim(),
    );
    await expect(
      orderConfirmationPage.lineItems.filter({
        hasText: testData.PRODUCT_NAME,
      }),
    ).toBeVisible();
    const orderId = await orderConfirmationPage.getOrderId();
    console.log("Order ID:", orderId);
    await orderConfirmationPage.goToMyOrders();

    // Verify in My Orders
    await expect(poManager.ordersPage().orderRows.first()).toBeVisible();
    await expect(
      poManager.ordersPage().orderRows.filter({ hasText: orderId }),
    ).toBeVisible();
    await ordersPage.viewOrder(orderId);

    await expect(ordersPage.orderDetailHeader).toBeVisible();
    await expect(ordersPage.page.getByText(orderId)).toBeVisible();
    await expect(
      ordersPage.page.getByText(testData.PRODUCT_NAME),
    ).toBeVisible();
    await expect(
      ordersPage.page.getByText(`Country - ${testData.COUNTRY}`),
    ).toHaveCount(2);
    await expect(
      ordersPage.addressBlocks.first().getByText(testData.COUNTRY),
    ).toBeVisible();
    await expect(
      ordersPage.addressBlocks.last().getByText(testData.COUNTRY),
    ).toBeVisible();

    // Go home
    await orderConfirmationPage.goHome();
  },
);
