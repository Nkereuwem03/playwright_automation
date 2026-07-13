import LoginPage from './LoginPage';
import ProductPage from './ProductPage';
import CartPage from './CartPage';
import CheckoutPage from './CheckoutPage';
import OrdersPage from './OrdersPage'
import OrderConfirmationPage from './OrderConfirmationPage'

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