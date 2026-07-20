import { test, expect } from "@playwright/test";

test("block network requests", async ({ browser }) => {
  const baseURL = "https://rahulshettyacademy.com/client/#/auth/login";
  const email = "nkereuwem.udoudo1@gmail.com";
  const password = "Designate9319.";
  const item = "ZARA COAT 3";
  const country = "Nigeria";
  
  const context = await browser.newContext();
  const page = await context.newPage();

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
  await page
    .locator('[placeholder="Select Country"]')
    .pressSequentially(country, { delay: 100 });
  await page.locator(".ta-results").first().waitFor(); 
  await expect(page.locator(".ta-results button")).toContainText(country);
  await page.locator(".ta-results button").filter({ hasText: country }).click();
  await expect(page.locator('[placeholder="Select Country"]')).toHaveValue(
    country,
  );
  await page.locator(".action__submit").click();

  await expect(page.locator(".hero-primary")).toContainText(
    " Thankyou for the order. ",
  );
  await expect(
    page.locator(".line-item.ng-star-inserted").filter({ hasText: item }),
  ).toBeVisible();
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
