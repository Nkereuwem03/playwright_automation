import { test } from "@playwright/test";

export interface TestData {
  LOGIN_URL: string;
  EMAIL: string;
  PASSWORD: string;
  PRODUCT_NAME: string;
  COUNTRY: string;
}

const validateEnv = () => {
  if (!process.env.LOGIN_URL) throw new Error("LOGIN_URL not set");
  if (!process.env.TEST_EMAIL) throw new Error("TEST_EMAIL not set");
  if (!process.env.TEST_PASSWORD) throw new Error("TEST_PASSWORD not set");
  if (!process.env.PRODUCT_NAME) throw new Error("PRODUCT_NAME not set");
  if (!process.env.COUNTRY) throw new Error("COUNTRY not set");
};

validateEnv();

export const customTest = test.extend<{ testData: TestData }>({
  testData: {
    LOGIN_URL: process.env.LOGIN_URL!,
    EMAIL: process.env.TEST_EMAIL!,
    PASSWORD: process.env.TEST_PASSWORD!,
    PRODUCT_NAME: process.env.PRODUCT_NAME!,
    COUNTRY: process.env.COUNTRY!,
  },
});
