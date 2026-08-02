import { test, expect, request } from "@playwright/test";

test("visual testing", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(process.env.FLIGHTAWARE_URL, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);

    const target = page.locator("main").first();
    await expect(target).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveTitle(/.+/);

    expect(await target.screenshot({ animations: "disabled" })).toMatchSnapshot("landing.png");
})