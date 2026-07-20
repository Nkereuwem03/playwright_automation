import LoginPage from './LoginPage';
import ProductPage from './ProductPage';
import CartPage from './CartPage';
import CheckoutPage from './CheckoutPage';
import OrdersPage from './OrdersPage'
import OrderConfirmationPage from './OrderConfirmationPage'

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