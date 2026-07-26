import { type Page } from "@playwright/test";
import LoginPage from "./LoginPage";
import ProductPage from "./ProductPage";
import CartPage from "./CartPage";
import CheckoutPage from "./CheckoutPage";
import OrdersPage from "./OrdersPage";
import OrderConfirmationPage from "./OrderConfirmationPage";

export default class POManagerPage {
  readonly page: Page;
  readonly createLoginPage: LoginPage;
  readonly createProductPage: ProductPage;
  readonly createCartPage: CartPage;
  readonly createCheckoutPage: CheckoutPage;
  readonly createOrdersPage: OrdersPage;
  readonly createOrderConfirmationPage: OrderConfirmationPage;

  constructor(page: Page) {
    this.page = page;
    this.createLoginPage = new LoginPage(page);
    this.createProductPage = new ProductPage(page);
    this.createCartPage = new CartPage(page);
    this.createCheckoutPage = new CheckoutPage(page);
    this.createOrdersPage = new OrdersPage(page);
    this.createOrderConfirmationPage = new OrderConfirmationPage(page);
  }

  loginPage() {
    return this.createLoginPage;
  }

  productPage() {
    return this.createProductPage;
  }

  cartPage() {
    return this.createCartPage;
  }

  checkoutPage() {
    return this.createCheckoutPage;
  }

  ordersPage() {
    return this.createOrdersPage;
  }

  orderConfirmationPage() {
    return this.createOrderConfirmationPage;
  }
}
