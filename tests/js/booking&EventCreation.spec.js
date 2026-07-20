import { test, expect } from "@playwright/test";

const BASE_URL = "https://eventhub.rahulshettyacademy.com";
const USER_EMAIL = "pablo51031@fanymail.com";
const USER_PASSWORD = "Test@123";
const EVENT_TITLE = `Test Event ${Date.now()}`;

test.beforeEach(async ({ page }) => {
  await page.goto(`${BASE_URL}/login`);

  await page.getByPlaceholder("you@email.com").fill(USER_EMAIL);

  await page.getByLabel("Password").fill(USER_PASSWORD);

  await page.locator("#login-btn").click();

  await page.getByRole("link", { name: "Browse Events →" }).waitFor();
  await expect(
    page.getByRole("link", { name: "Browse Events →" }),
  ).toBeVisible();

  await page.getByTestId("nav-bookings").click();

  const bookingCards = page.getByTestId("booking-card");

  const hasBookings = await bookingCards
    .first()
    .waitFor({ state: "visible", timeout: 3000 })
    .then(() => true)
    .catch(() => false);

  if (hasBookings) {
    const bookingCount = await bookingCards.count();
    for (let i = 0; i < bookingCount; i++) {
      await bookingCards
        .first()
        .getByRole("button", { name: "Cancel Booking" })
        .click();
      await page.getByRole("button", { name: "Yes, cancel it" }).click();
      await expect(
        page.getByText("Booking cancelled successfully"),
      ).toBeVisible();
    }
  }

  await page.getByRole("heading", { name: "My Bookings", level: 1 }).waitFor();
  await expect(page.getByRole("heading", { name: "My Bookings" })).toBeVisible();
  await expect(page.getByText("No bookings yet")).toBeVisible();
});

test("booking flow and event creation", async ({ page }) => {
  await page.getByRole("button", { name: "Admin" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Manage Events" })
    .click();

  await page.locator("#event-title-input").fill(EVENT_TITLE);
  await page
    .getByPlaceholder("Describe the event…")
    .fill("This is a test event");
  await page.getByLabel("Category*").selectOption("Concert");
  await page.getByLabel("City").fill("Uyo");
  await page.getByLabel("Venue").fill("Monty Suite");
  await page.getByLabel("Event Date & Time").fill("2027-06-24T17:00");
  await page.getByLabel("Price ($)*").fill("1000");
  await page.getByLabel("Total Seats").fill("50");
  await page
    .getByRole("textbox", { name: "Image URL (optional)" })
    .fill("https://image.com");
  await page.locator("#add-event-btn").click();
  await expect(page.getByText("Event created!")).toBeVisible();

  await page.getByTestId("nav-events").click();
  await expect(page.getByTestId("event-card").first()).toBeVisible();
  const eventCard = page
    .getByTestId("event-card")
    .filter({ hasText: EVENT_TITLE });
  await expect(eventCard).toBeVisible();
  const seatsText = await eventCard.getByText(/seats available/i).textContent();
  const seatsBeforeBooking = parseInt(seatsText); // → 526
  await eventCard.getByTestId("book-now-btn").click();

  await page.locator("#ticket-count").waitFor();
  await expect(page.locator("#ticket-count")).toHaveText("1");
  await page.getByLabel("Full Name").fill("Pablo");
  await page.locator("#customer-email").fill(USER_EMAIL);
  await page.getByPlaceholder("+91 98765 43210").fill("1234567890");

  await page.locator(".confirm-booking-btn").click();
  await expect(page.getByText("Booking confirmed!")).toBeVisible();

  const bookingRef = await page.locator(".booking-ref").textContent();
  await page.getByRole("button", { name: "View My Bookings" }).click();
  await expect(page).toHaveURL(`${BASE_URL}/bookings`);

  await page.getByTestId("booking-card").first().waitFor();
  const bookingCard = page
    .getByTestId("booking-card")
    .filter({ hasText: bookingRef });
  await expect(bookingCard).toBeVisible();
  await expect(bookingCard).toContainText(EVENT_TITLE);

  await page.goto(`${BASE_URL}/events`);

  const updatedEventCard = page
    .getByTestId("event-card")
    .filter({ hasText: EVENT_TITLE });
  await expect(updatedEventCard).toBeVisible();
  const updatedSeatsText = await updatedEventCard
    .getByText(/seats available/i)
    .textContent();
  const seatsAfterBooking = parseInt(updatedSeatsText);
  await expect(seatsAfterBooking).toBe(seatsBeforeBooking - 1);
});

test("Single ticket booking is eligible for refund", async ({ page }) => {
  // step 1: Log in

  // step 2: Book first event with 1 ticket (default)
  await page.goto(`${BASE_URL}/events`);
  const eventCard = page.getByTestId("event-card").first();
  await eventCard.getByTestId("book-now-btn").click();
  await page.getByLabel("Full Name").fill("Pablo");
  await page.locator("#customer-email").fill(USER_EMAIL);
  await page.getByPlaceholder("+91 98765 43210").fill("1234567890");
  await page.locator(".confirm-booking-btn").click();

  // step 3: Navigate to booking detail
  await page.getByRole("button", { name: "View My Bookings" }).click();
  await expect(page).toHaveURL(`${BASE_URL}/bookings`);
  const myBookings = page.getByTestId("booking-card");
  await myBookings
    .first()
    .getByRole("button", { name: "View Details" })
    .click();
  await expect(page.getByText("Booking Information")).toBeVisible();

  // Step 4: Validate booking ref
  const bookingRef = await page
    .locator("span.font-mono.font-bold.text-indigo-600")
    .textContent();
  const bookingRefFirstCharacter = bookingRef.charAt(0).toUpperCase();
  const eventTitle = await page.locator("h1").textContent();
  // const eventName = await page.getByRole("heading", { level: 1 }).textContent();
  expect(bookingRefFirstCharacter).toBe(
    eventTitle.trim().charAt(0).toUpperCase(),
  );

  // Step 5: Check refund eligibility
  await page
    .getByRole("button", { name: "Check eligibility for refund?" })
    .click();
  await expect(page.getByTestId("refund-spinner")).toBeVisible();
  await expect(page.getByTestId("refund-spinner")).not.toBeVisible({
    timeout: 6000,
  });

  // Step 6: Validate result
  const refundText = await page.locator("#refund-result");
  await expect(refundText).toBeVisible();
  await expect(refundText).toContainText("Eligible for refund");
  await expect(refundText).toContainText(
    "Single-ticket bookings qualify for a full refund",
  );
});

test("Group ticket booking is NOT eligible for refund", async ({
  page,
}) => {
  // step 1: Log in

  // step 2: Book first event with 1 ticket (default)
  await page.locator("#nav-events").filter({ hasText: "Events" }).click();
  const eventCard = page.getByTestId("event-card").first();
  await eventCard.getByTestId("book-now-btn").click();
  await page.getByRole("button", { name: "+" }).click();
  await page.getByRole("button", { name: "+" }).click();
  await page.getByLabel("Full Name").fill("Pablo");
  await page.locator("#customer-email").fill(USER_EMAIL);
  await page.getByPlaceholder("+91 98765 43210").fill("1234567890");
  await page.locator(".confirm-booking-btn").click();

  // step 3: Navigate to booking detail
  await page.getByRole("button", { name: "View My Bookings" }).click();
  await expect(page).toHaveURL(`${BASE_URL}/bookings`);
  const myBookings = page.getByTestId("booking-card");
  await myBookings
    .first()
    .getByRole("button", { name: "View Details" })
    .click();
  await expect(page.getByText("Booking Information")).toBeVisible();

  // Step 4: Validate booking ref
  const bookingRef = await page
    .locator("span.font-mono.font-bold.text-indigo-600")
    .textContent();
  const bookingRefFirstCharacter = bookingRef.charAt(0).toUpperCase();
  const eventTitle = await page.locator("h1").textContent();
  // const eventName = await page.getByRole("heading", { level: 1 }).textContent();
  expect(bookingRefFirstCharacter).toBe(
    eventTitle.trim().charAt(0).toUpperCase(),
  );

  // Step 5: Check refund eligibility
  await page
    .getByRole("button", { name: "Check eligibility for refund?" })
    .click();
  await expect(page.getByTestId("refund-spinner")).toBeVisible();
  await expect(page.getByTestId("refund-spinner")).not.toBeVisible();

  // Step 6: Validate result
  const refundText = await page.locator("#refund-result");
  await expect(refundText).toBeVisible();
  await expect(refundText).toContainText("Not eligible for refund.");
  await expect(refundText).toContainText(
    "Group bookings (3 tickets) are non-refundable.",
  );
});
