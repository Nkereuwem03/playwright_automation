import LoginPage from './LoginPage.js';
import ProductPage from './ProductPage.js';
import CartPage from './CartPage.js';
import CheckoutPage from './CheckoutPage.js';
import OrdersPage from './OrdersPage.js'
import OrderConfirmationPage from './OrderConfirmationPage.js'

export default class POManagerPage { 
    constructor(page) {
        this.page = page;
        this.loginPage = new LoginPage(page);
        this.productPage = new ProductPage(page);
        this.cartPage = new CartPage(page);
        this.checkoutPage = new CheckoutPage(page);
        this.ordersPage = new OrdersPage(page);
        this.orderConfirmationPage = new OrderConfirmationPage(page);
    }

    async loginPage() { 
        return this.loginPage;
    }
    
    async productPage() {
        return this.productPage;
    }

    async cartPage() {
        return this.cartPage;
    }

    async checkoutPage() {
        return this.checkoutPage;
    }

    async ordersPage() {
        return this.ordersPage;
    }

    async orderConfirmationPage() {
        return this.orderConfirmationPage;
    }
}