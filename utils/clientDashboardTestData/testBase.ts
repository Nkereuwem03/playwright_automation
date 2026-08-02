import { test } from "@playwright/test";

export interface TestData {
  LOGIN_URL: string;
  PRODUCT_NAME: string;
  COUNTRY: string;
}

const getEnvOrThrow = (key: string): string => {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`${key} not set`);
  return value;
};

export const customTest = test.extend<{ testData: TestData }>({
  testData: async ({}, use) => {
    await use({
      LOGIN_URL: getEnvOrThrow("LOGIN_URL"),
      PRODUCT_NAME: getEnvOrThrow("PRODUCT_NAME"),
      COUNTRY: getEnvOrThrow("COUNTRY"),
    });
  },
});
