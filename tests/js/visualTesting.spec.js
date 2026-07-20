import { test, expect, request } from "@playwright/test";

test("visual testing", async ({ page }) => { 
    await page.goto("https://flightaware.com/");
    // await page.screenshot({ path: "rediff.png", fullPage: true });
    expect(await page.screenshot()).toMatchSnapshot("landing.png");
})