import { expect, test, type Page } from "@playwright/test";
import { simpleParser, type ParsedMail } from "mailparser";
import { SMTPServer } from "smtp-server";

/** The brief's launch tests, with a real mail server standing in for the lead inbox. */

let inbox: ParsedMail[] = [];
let rejectMail = false;
const server = new SMTPServer({
  authOptional: true,
  disabledCommands: ["STARTTLS", "AUTH"],
  onRcptTo: (_address, _session, done) => done(rejectMail ? new Error("Mailbox unavailable") : null),
  onData(stream, _session, done) {
    simpleParser(stream).then((mail) => {
      inbox.push(mail);
      done();
    }, done);
  },
});

test.beforeAll(() => new Promise<void>((resolve) => void server.listen(2525, "127.0.0.1", resolve)));
test.afterAll(() => new Promise<void>((resolve) => void server.close(resolve)));
test.beforeEach(async ({ page }) => {
  inbox = [];
  rejectMail = false;
  // Stands in for Google's tick box. contact.php still checks the token with Google.
  await page.route(/google\.com\/recaptcha|recaptcha\.net/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `window.grecaptcha = { render: () => 0, getResponse: () => (window.untickCaptcha ? "" : "test-token"), reset: () => { window.captchaResets = (window.captchaResets || 0) + 1; }, ready: (f) => f() };
        window[new URL(document.currentScript.src).searchParams.get("onload")]?.();`,
    }),
  );
});

const events = (page: Page) =>
  page.evaluate(() => (window.dataLayer ?? []).map((e) => (e as { event: string }).event));
const submitButton = (page: Page) => page.getByRole("button", { name: "Request Apartment Options" });

test("rent enquiry reaches the inbox with every field, once", async ({ page }) => {
  await page.goto("/?utm_source=test");
  await expect(page.getByText("Area: Reem Island, Abu Dhabi")).toBeVisible();
  await page.getByLabel("Bedrooms").selectOption("2 bedrooms");
  await page.getByLabel("Annual rent (AED)").selectOption("90,000 to 130,000");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Renter");
  await page.getByLabel("Mobile or WhatsApp").fill("+971 50 000 0001");
  await submitButton(page).dblclick();

  await expect(page.getByRole("heading", { name: "Thanks. We’ve received your request." })).toBeFocused();
  await expect(page.getByText("One of our agents will contact you to discuss your apartment requirements.")).toBeVisible();

  expect(inbox).toHaveLength(1);
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  for (const line of [
    "Rent / Buy: Rent",
    "Area: Reem Island, Abu Dhabi",
    "Bedrooms: 2 bedrooms",
    "Annual rent (AED): 90,000 to 130,000",
    "Name: Test Renter",
    "Mobile / WhatsApp: +971 50 000 0001",
    "Source page: https://example.test/?utm_source=test",
  ])
    expect(text).toContain(line);

  const sent = await events(page);
  for (const name of ["form_start", "enquiry_submitted"]) expect(sent.filter((e) => e === name)).toHaveLength(1);
  expect(sent.filter((e) => e === "form_step_complete")).toHaveLength(2);
  const layer = await page.evaluate(() => JSON.stringify(window.dataLayer));
  expect(layer).not.toMatch(/Test Renter|971/);
  expect(page.url()).not.toContain("Renter");
});

test("buy enquiry: budget label, building prefill, editing keeps contact details", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Enquire about Sky Tower" }).click();
  await expect(page.getByText("Building: Sky Tower")).toBeInViewport();
  await page.getByText("Buy", { exact: true }).click();
  await expect(page.getByLabel("Annual rent (AED)")).toHaveCount(0);
  await page.getByLabel("Purchase budget (AED)").selectOption("1.2 to 2 million");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Buyer");
  await page.getByLabel("Email").fill("buyer@example.test");

  await page.getByRole("button", { name: "Edit preferences" }).click();
  await page.getByLabel("Bedrooms").selectOption("Studio");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Name")).toHaveValue("Test Buyer");
  await expect(page.getByLabel("Email")).toHaveValue("buyer@example.test");
  await submitButton(page).click();

  await expect(page.getByRole("heading", { name: /Thanks/ })).toBeVisible();
  expect(inbox[0].subject).toContain("Buy enquiry: Reem Island, Abu Dhabi, Sky Tower");
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  expect(text).toContain("Building: Sky Tower");
  expect(text).toContain("Purchase budget (AED): 1.2 to 2 million");
  expect(text).toContain("Bedrooms: Studio");
  expect(inbox[0].replyTo?.text).toBe("buyer@example.test");
});

test("switching Rent and Buy keeps each budget", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Annual rent (AED)").selectOption("Over 180,000");
  await page.getByText("Buy", { exact: true }).click();
  await page.getByText("Rent", { exact: true }).click();
  await expect(page.getByLabel("Annual rent (AED)")).toHaveValue("Over 180,000");
});

test("validation asks for a name and one contact method", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).click();
  await submitButton(page).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Enter a phone number or an email address so an agent can reply.")).toBeVisible();
  await expect(page.getByLabel("Name")).toBeFocused();
  await page.getByLabel("Name").fill("A");
  await page.getByLabel("Email").fill("not-an-email");
  await submitButton(page).click();
  await expect(page.getByText(/Enter a valid email address/)).toBeVisible();
  expect(inbox).toHaveLength(0);
});

test("a rejected delivery shows no confirmation, keeps details and can be retried", async ({ page }) => {
  rejectMail = true;
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Retry");
  await page.getByLabel("Email").fill("retry@example.test");
  await submitButton(page).click();
  await expect(page.getByRole("alert").getByText(/couldn't send your request/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Thanks/ })).toHaveCount(0);
  await expect(page.getByLabel("Name")).toHaveValue("Test Retry");

  rejectMail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: /Thanks/ })).toBeVisible();
  expect(inbox).toHaveLength(1);
});

test("no request is sent until the reCAPTCHA is ticked", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => Object.assign(window, { untickCaptcha: true }));
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("No Tick");
  await page.getByLabel("Email").fill("notick@example.test");
  await submitButton(page).click();
  await expect(page.getByText("Please complete the reCAPTCHA verification.")).toBeVisible();
  expect(inbox).toHaveLength(0);
});

test("contact.php checks every request itself", async ({ request }) => {
  const data = { intent: "rent", bedrooms: "Any", budget: "Any", name: "Api", email: "api@example.test", sourcePage: "https://evil.test/x", recaptchaToken: "t" };
  const post = async (changes: object) => (await request.post("/contact.php", { data: { ...data, ...changes } })).status();
  expect((await request.get("/contact.php")).status()).toBe(405);
  expect((await request.post("/contact.php", { data: "null", headers: { "content-type": "application/json" } })).status()).toBe(400);
  expect(await post({ recaptchaToken: "" })).toBe(400);
  expect(await post({ email: "" })).toBe(422);
  expect(await post({ email: "a@b.test\r\nBcc: x@evil.test" })).toBe(422);
  expect(await post({ intent: "steal" })).toBe(422);
  expect(await post({ name: ["x"] })).toBe(422);
  expect(inbox).toHaveLength(0);

  expect(await post({ name: "<b>Zoë</b>", building: "Sky\r\nBcc: x@evil.test" })).toBe(200);
  expect(inbox).toHaveLength(1);
  expect(inbox[0].headers.has("bcc")).toBe(false);
  expect(inbox[0].html).toContain("&lt;b&gt;Zoë&lt;/b&gt;");
  expect(inbox[0].text).toContain("https://example.test/x");
});

for (const width of [320, 390, 768, 1024, 1440])
  test(`layout holds at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width < 1024) {
      const form = await page.getByRole("form", { name: "Apartment enquiry" }).boundingBox();
      const photo = await page.locator("main > section > div").nth(1).boundingBox();
      expect(form!.y).toBeLessThan(photo!.y);
    }
  });

test("search basics and section links", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /^http:\/\/localhost:3100\/?$/);
  await expect(page.locator("h1")).toHaveCount(1);
  for (const href of await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))
    await expect(page.locator(href)).toHaveCount(1);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/privacy");
  await page.goto("/privacy");
  await expect(page).toHaveTitle(/Privacy/);
});
