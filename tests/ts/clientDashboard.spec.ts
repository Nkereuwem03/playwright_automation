import { expect } from "@playwright/test";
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

const email = process.env.TEST_EMAIL?.trim() ?? "";
const password = process.env.TEST_PASSWORD?.trim() ?? "";

test.describe.configure({ mode: "serial" });

let loginPage: LoginPage,
  productPage: ProductPage,
  cartPage: CartPage,
  checkoutPage: CheckoutPage,
  orderConfirmationPage: OrderConfirmationPage,
  ordersPage: OrdersPage;
let poManager: POManagerPage;

async function runPurchaseFlow({
  loginUrl,
  productName,
  country,
  confirmationHeaderAssertion,
}: {
  loginUrl: string;
  productName: string;
  country: string;
  confirmationHeaderAssertion: (header: any) => Promise<void>;
}) {
  await loginPage.login(loginUrl, email, password);
  await expect(productPage.productCard.first()).toBeVisible();
  await productPage.addToCart(productName);

  await cartPage.goToCartPage();
  await expect(cartPage.cartItemCard.first()).toBeVisible();
  await expect(cartPage.cartItemName).toContainText(productName);
  await cartPage.clickBuyNow(productName);

  await expect(checkoutPage.checkoutHeader).toBeVisible();
  await expect(checkoutPage.userEmailLabel).toContainText(email);
  await checkoutPage.selectCountry(country);
  await expect(checkoutPage.countryInput).toHaveValue(/niger/i);
  await checkoutPage.placeOrder();

  await confirmationHeaderAssertion(orderConfirmationPage.confirmationHeader);
  await orderConfirmationPage.expectProductVisible(productName);
  const orderId = await orderConfirmationPage.getOrderId();
  console.log("Order ID:", orderId);
  await orderConfirmationPage.goToMyOrders();

  await expect(poManager.ordersPage().orderRows.first()).toBeVisible();
  await expect(
    poManager.ordersPage().orderRows.filter({ hasText: orderId }),
  ).toBeVisible();
  await ordersPage.viewOrder(orderId);

  await expect(ordersPage.orderDetailHeader).toBeVisible();
  await expect(ordersPage.page.getByText(orderId)).toBeVisible();
  await expect(ordersPage.page.getByText(productName)).toBeVisible();
  await expect(ordersPage.page.getByText(`Country - ${country}`)).toHaveCount(
    2,
  );
  await expect(
    ordersPage.addressBlocks.first().getByText(country),
  ).toBeVisible();
  await expect(
    ordersPage.addressBlocks.last().getByText(country),
  ).toBeVisible();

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
});

for (const [i, { LOGIN_URL, PRODUCT_NAME, COUNTRY }] of orderData.entries()) {
  test(`${email} - ${PRODUCT_NAME} - client dashboard - full purchase flow - ${i + 1}`, async () => {
    await runPurchaseFlow({
      loginUrl: LOGIN_URL,
      productName: PRODUCT_NAME,
      country: COUNTRY,
      confirmationHeaderAssertion: async (header) => {
        await expect(header).toBeVisible({ timeout: 10000 });
      },
    });
  });
}

customTest(
  "client dashboard - full purchase flow - with fixtures",
  async ({ testData }) => {
    await runPurchaseFlow({
      loginUrl: testData.LOGIN_URL,
      productName: testData.PRODUCT_NAME,
      country: testData.COUNTRY,
      confirmationHeaderAssertion: async (header) => {
        await expect(header).toContainText("Thankyou for the order.".trim());
      },
    });
  },
);
