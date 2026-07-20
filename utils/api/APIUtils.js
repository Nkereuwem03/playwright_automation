export default class APIUtils {
    constructor(apiContext, expect) {
        this.apiContext = apiContext;
    }

    async getToken(url, userEmail, userPassword) {
        const loginResponse = await this.apiContext.post(
            url, // "https://rahulshettyacademy.com/api/ecom/auth/login",
            {
                data: {
                    userEmail,
                    userPassword,
                },
            },
        );
        const loginResponseBody = await loginResponse.json();
        return loginResponseBody.token;
    }

    async createOrder(url, token, orderPayload) {
        const createOrderResponse = await this.apiContext.post(
            url, // "https://rahulshettyacademy.com/api/ecom/order/create-order",
            {
                headers: {
                    Authorization: token,
                    "Content-Type": "application/json",
                },
                data: orderPayload,
            },
        );
        const orderResponseBody = await createOrderResponse.json();
        return orderResponseBody.orders;
    }
}
