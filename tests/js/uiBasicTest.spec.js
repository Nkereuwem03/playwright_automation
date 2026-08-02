import { test, expect } from "@playwright/test";

test("block network requests", async ({ page }) => {
  const baseURL = process.env.LOGIN_URL;
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;
  const item = process.env.PRODUCT_NAME;
  const country = process.env.COUNTRY;

  // await page.route("**/*.{jpeg,jpg,png}", (route) => {
  //   route.abort();
  // });

  page.on("request", (request) => {
    // if (request.url().endsWith(".jpg") || request.url().endsWith(".jpeg") || request.url().endsWith(".png")) {
    //   console.log(`Blocking image request: ${request.url()}`);
    // }
    console.log(`Processing request: ${request.url()}`);
  });

  page.on("response", (response) => {
    console.log(`Received response: ${response.url()} - ${response.status()}`);
    console.log(`Response headers: ${JSON.stringify(response.headers())}`);
    // console.log(`Response body: ${response.body().toString()}`);
    console.log(`Response status: ${response.status()}`);
  });

  const products = page.locator(".card-body");
  const cartItems = page.locator(".infoWrap");

  await page.goto(baseURL);
  await page.getByPlaceholder("email@example.com").fill(email);
  await page.getByPlaceholder("enter your passsword").fill(password);
  await page.getByRole("button", { name: "Login" }).click();

  // Wait for products to load and find the specific one
  await products.first().waitFor();

  // Cleaner way to find and click the specific item without manual loops
  await products
    .filter({ hasText: item })
    .getByRole("button", { name: " Add To Cart" })
    .click();

  await page.locator('[routerlink="/dashboard/cart"]').click();

  // Wait for cart and verify item presence
  await cartItems.first().waitFor();
  await expect(page.locator(".cartSection h3")).toContainText(item);
  await cartItems
    .filter({ hasText: item })
    .getByRole("button", { name: "Buy Now" })
    .click();

  await expect(page.locator(".user__name label")).toContainText(email);
  const countryInput = page.locator('[placeholder="Select Country"]');
  const countryOptions = page.locator('.ta-results button');

  await countryInput.click();
  await countryInput.fill(country);

  const matchingOption = countryOptions.filter({ hasText: country }).first();
  if (await matchingOption.count()) {
    await matchingOption.waitFor({ state: 'visible', timeout: 5000 });
    await matchingOption.click();
  } else {
    await countryInput.press('Enter');
  }
  await expect(countryInput).toHaveValue(country, { timeout: 10000 });
  await page.locator(".action__submit").click();

  const confirmationHeader = page.locator(".hero-primary").first();
  await confirmationHeader.waitFor({ state: "visible", timeout: 20000 });
  await expect(confirmationHeader).toContainText(/thank.?you/i, { timeout: 10000 });
  await expect(
    page.locator(".line-item.ng-star-inserted").filter({ hasText: item }),
  ).toBeVisible({ timeout: 10000 });
  const orderId = await page
    .locator(".em-spacer-1 .ng-star-inserted")
    .first()
    .textContent();
  const cleanOrderId = orderId.replace(/[\s|]/g, "");
  console.log("Clean Order ID:", cleanOrderId);
  await page.locator('button[routerlink="/dashboard/myorders"]').click();

  await page.locator("tr.ng-star-inserted").first().waitFor();
  await expect(
    page.locator("tr.ng-star-inserted").filter({ hasText: cleanOrderId }),
  ).toBeVisible();
  await page
    .locator("tr.ng-star-inserted")
    .filter({ hasText: cleanOrderId })
    .getByRole("button", { name: "View" })
    .click();

  await expect(page.getByText("Thank you for Shopping With Us")).toBeVisible();
  await expect(page.getByText(cleanOrderId)).toBeVisible();
  await expect(page.getByText(item)).toBeVisible();
  await expect(page.getByText("Country - Nigeria")).toHaveCount(2);
  const billingAddress = page.locator(".address").first();
  const deliveryAddress = page.locator(".address").last();

  await expect(billingAddress.getByText("Nigeria")).toBeVisible();
  await expect(deliveryAddress.getByText("Nigeria")).toBeVisible();

  await page.getByRole("button", { name: "HOME" }).click();
});
