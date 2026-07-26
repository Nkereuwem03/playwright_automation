import LoginPage from './LoginPage.js';
import ProductPage from './ProductPage.js';
import CartPage from './CartPage.js';
import CheckoutPage from './CheckoutPage.js';
import OrdersPage from './OrdersPage.js'
import OrderConfirmationPage from './OrderConfirmationPage.js'

export default class POManagerPage { 
    constructor(page) {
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