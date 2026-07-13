import { test } from '@playwright/test';

export const customTest = test.extend({
    testData: {
        LOGIN_URL: "https://rahulshettyacademy.com/client/#/auth/login",
        EMAIL: "nkereuwem.udoudo1@gmail.com",
        PASSWORD: "Designate9319.",
        PRODUCT_NAME: "ZARA COAT 3",
        COUNTRY: "Nigeria",
    },
});








