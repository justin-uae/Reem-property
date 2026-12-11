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
  // The IP country lookup that sets the default dialling code.
  await page.route("https://api.country.is/", (route) => route.fulfill({ contentType: "application/json", body: '{"ip":"192.0.2.1","country":"AE"}' }));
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
const phoneField = (page: Page) => page.getByRole("textbox", { name: "Mobile or WhatsApp" });
const submitButton = (page: Page) => page.getByRole("button", { name: "Request Property Options" });

test("rent enquiry reaches the inbox with every field, once", async ({ page }) => {
  await page.goto("/?utm_source=test");
  await expect(page.getByText("Area: Reem Island, Abu Dhabi")).toBeVisible();
  await page.getByLabel("Bedrooms").selectOption("2 bedrooms");
  await page.getByLabel("Annual rent (AED)").selectOption("90,000 to 130,000");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Renter");
  await phoneField(page).fill("050 000 0001");
  await submitButton(page).dblclick();

  await expect(page.getByRole("heading", { name: "Thanks. We’ve received your request." })).toBeFocused();
  await expect(page.getByText("One of our agents will contact you to discuss your property requirements.")).toBeVisible();

  expect(inbox).toHaveLength(1);
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  for (const line of [
    "Residential / Commercial: Residential",
    "Rent / Buy: Rent",
    "Area: Reem Island, Abu Dhabi",
    "Bedrooms: 2 bedrooms",
    "Annual rent (AED): 90,000 to 130,000",
    "Name: Test Renter",
    "Mobile / WhatsApp: +971 50 000 0001 (AE)",
    "Additional information: None",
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
  await page.locator("#buildings").getByRole("link", { name: "Sky Tower", exact: true }).click();
  await expect(page).toHaveURL(/\/towers\/sky-tower\/$/);
  await expect(page.getByText("Building: Sky Tower")).toBeVisible();
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Buy", { exact: true }).click();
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
  expect(inbox[0].subject).toContain("Residential buy enquiry: Reem Island, Abu Dhabi, Sky Tower");
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  expect(text).toContain("Building: Sky Tower");
  expect(text).toContain("Purchase budget (AED): 1.2 to 2 million");
  expect(text).toContain("Bedrooms: Studio");
  expect(inbox[0].replyTo?.text).toBe("buyer@example.test");
});

test("switching Rent and Buy keeps each budget", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByLabel("Annual rent (AED)").selectOption("Over 180,000");
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Buy", { exact: true }).click();
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Rent", { exact: true }).click();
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
  const data = { category: "residential", intent: "rent", unit: "Any", budget: "Any", name: "Api", email: "api@example.test", sourcePage: "https://evil.test/x", recaptchaToken: "t" };
  const post = async (changes: object) => (await request.post("/contact.php", { data: { ...data, ...changes } })).status();
  expect((await request.get("/contact.php")).status()).toBe(405);
  expect((await request.post("/contact.php", { data: "null", headers: { "content-type": "application/json" } })).status()).toBe(400);
  expect(await post({ recaptchaToken: "" })).toBe(400);
  expect(await post({ email: "" })).toBe(422);
  expect(await post({ email: "a@b.test\r\nBcc: x@evil.test" })).toBe(422);
  expect(await post({ intent: "steal" })).toBe(422);
  expect(await post({ category: "industrial" })).toBe(422);
  expect(await post({ message: "x".repeat(1001) })).toBe(422);
  expect(await post({ name: ["x"] })).toBe(422);
  expect(inbox).toHaveLength(0);

  expect(await post({ name: "<b>Zoë</b>", building: "Sky\r\nBcc: x@evil.test", message: "Line one\r\n<i>Line two</i>" })).toBe(200);
  expect(inbox).toHaveLength(1);
  expect(inbox[0].headers.has("bcc")).toBe(false);
  expect(inbox[0].html).toContain("&lt;b&gt;Zoë&lt;/b&gt;");
  expect(inbox[0].text).toContain("https://example.test/x");
  expect(inbox[0].html).toContain("Line one<br />\n&lt;i&gt;Line two&lt;/i&gt;");
});

for (const width of [320, 390, 768, 1024, 1440])
  test(`layout holds at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width < 1024) {
      const form = await page.getByRole("form", { name: "Property enquiry" }).boundingBox();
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

test("every area guide is indexable, linked and in the sitemap", async ({ page, request }) => {
  test.setTimeout(120_000);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const guides = [...sitemap.matchAll(/<loc>[^<]*(\/guides\/[^<]+\/)<\/loc>/g)].map((m) => m[1]);
  expect(guides.length).toBeGreaterThanOrEqual(30);
  expect(sitemap).toContain("/guides/</loc>");
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Allow: \//);
  expect(robots).toMatch(/Sitemap: \S+\/sitemap\.xml/);

  await page.goto("/guides/");
  const listed = await page.locator('main a[href^="/guides/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(listed)).toEqual(new Set(guides));

  const titles = new Set<string>();
  const internal = new Set<string>();
  for (const path of guides) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    const title = await page.title();
    expect(title.length, path).toBeLessThanOrEqual(60);
    expect(titles.has(title), `duplicate title ${title}`).toBe(false);
    titles.add(title);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{80,160}/);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(`${path}$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/images\/og\/.+\.jpg$/);
    const img = page.locator("article img").first();
    await expect(img).toHaveAttribute("alt", /.{10,}/);
    expect(await img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), path).toBe(true);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))
      internal.add(href.split("#")[0]);
  }
  for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
  for (const file of guides.map((g) => `/images/og/${g.split("/")[2]}.jpg`)) expect((await request.get(file)).status(), file).toBe(200);
});

test("a guide page fits a small phone and links to the enquiry form", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/guides/reem-island-vs-saadiyat-island/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("link", { name: "Start your enquiry" }).click();
  await expect(page.getByRole("form", { name: "Property enquiry" })).toBeInViewport();
});

test("commercial enquiry with a chosen country code and additional information", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Commercial", { exact: true }).click();
  await expect(page.getByLabel("Bedrooms")).toHaveCount(0);
  await page.getByLabel("Property type").selectOption("Office");
  await page.getByLabel("Annual rent (AED)").selectOption("100,000 to 250,000");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Office");

  // The country list opens from the code button, can be searched and is used with the keyboard.
  await page.getByRole("button", { name: /United Arab Emirates \+971/ }).click();
  await page.getByRole("combobox", { name: "Search countries" }).fill("united king");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /United Kingdom \+44/ })).toBeFocused();
  await phoneField(page).fill("7700 900123");
  await page.getByLabel("Additional information").fill("Fitted office\nNear the bridge");
  await submitButton(page).click();

  await expect(page.getByRole("heading", { name: /Thanks/ })).toBeVisible();
  expect(inbox[0].subject).toContain("Commercial rent enquiry");
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  for (const line of [
    "Residential / Commercial: Commercial",
    "Property type: Office",
    "Annual rent (AED): 100,000 to 250,000",
    "Mobile / WhatsApp: +44 7700 900123 (GB)",
    "Additional information: Fitted office Near the bridge",
  ])
    expect(text).toContain(line);
  expect(inbox[0].html).toContain("Fitted office<br />");
});

test("the country code starts as the visitor's country and switching Residential keeps choices", async ({ page }) => {
  await page.route("https://api.country.is/", (route) => route.fulfill({ contentType: "application/json", body: '{"country":"IN"}' }));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByLabel("Bedrooms").selectOption("3 bedrooms");
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Commercial", { exact: true }).click();
  await page.getByRole("form", { name: "Property enquiry" }).getByText("Residential", { exact: true }).click();
  await expect(page.getByLabel("Bedrooms")).toHaveValue("3 bedrooms");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("button", { name: /India \+91/ })).toBeVisible();
});



test("the contact page has the form and is linked from every page", async ({ page, request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/contact/</loc>");
  for (const path of ["/", "/guides/", "/off-plan/sunstone/"]) {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact/");
  }
  await page.goto("/contact/");
  await expect(page).toHaveTitle(/Contact/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("form", { name: "Property enquiry" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("dark mode follows the system, and the switch is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "false");
  await page.goto("/contact/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(255, 255, 255)");
  await page.getByRole("button", { name: "Dark mode" }).click();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe("rgb(255, 255, 255)");
});

/** Title, single h1, description, canonical, share image and structured data for each page in a listing. */
async function checkPages(page: Page, request: import("@playwright/test").APIRequestContext, paths: string[], types: string[]) {
  const titles = new Set<string>();
  for (const path of paths) {
    expect((await page.goto(path))?.status(), path).toBe(200);
    const title = await page.title();
    expect(title.length, `${path}: ${title}`).toBeLessThanOrEqual(60);
    expect(titles.has(title), `duplicate title ${title}`).toBe(false);
    titles.add(title);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^.{80,160}$/);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(`${path}$`));
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect((await request.get(new URL(og!).pathname)).status(), og!).toBe(200);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual(types);
  }
}

test("towers: home page preview, a listing of every tower and a page for each", async ({ page, request }) => {
  test.setTimeout(120_000);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>[^<]*(\/towers\/[^<]+\/)<\/loc>/g)].map((m) => m[1]);
  expect(paths.length).toBeGreaterThanOrEqual(30);
  expect(sitemap).toContain("/towers/</loc>");

  await page.goto("/");
  await expect(page.locator("#buildings li")).toHaveCount(9);
  await page.getByRole("link", { name: `View all ${paths.length} Reem Island towers` }).click();
  await expect(page).toHaveURL(/\/towers\/$/);
  await expect(page.locator("h1")).toHaveText("Residential towers on Reem Island");
  const listed = await page.locator('main li a[href^="/towers/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(listed)).toEqual(new Set(paths));
  // One h2 per district, and no two towers share a photograph.
  expect(await page.locator("main h2").count()).toBeGreaterThanOrEqual(4);
  const srcs = await page.locator("main li img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")));
  expect(new Set(srcs).size).toBe(srcs.length);

  await checkPages(page, request, paths, ["ApartmentComplex", "BreadcrumbList", "FAQPage"]);
});

test("off-plan: home page preview, a listing of every project and enquiries name the project", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>[^<]*(\/off-plan\/[^<]+\/)<\/loc>/g)].map((m) => m[1]);
  expect(paths.length).toBeGreaterThanOrEqual(10);

  await page.goto("/");
  await expect(page.locator('#off-plan a[href^="/off-plan/"][href$="/"]:not([href="/off-plan/"])')).toHaveCount(6);
  await page.getByRole("link", { name: `View all ${paths.length} off-plan projects` }).click();
  await expect(page).toHaveURL(/\/off-plan\/$/);
  const listed = await page.locator('main li a[href^="/off-plan/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(new Set(listed)).toEqual(new Set(paths));

  await checkPages(page, request, paths, ["ApartmentComplex", "BreadcrumbList", "FAQPage"]);
  await checkPages(page, request, ["/off-plan/"], ["CollectionPage", "BreadcrumbList", "FAQPage"]);

  await page.goto("/off-plan/rivage/");
  await expect(page.getByText("Project: Rivage")).toBeVisible();
  await expect(page.getByLabel("Purchase budget (AED)")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name").fill("Test Investor");
  await page.getByLabel("Email").fill("investor@example.test");
  await submitButton(page).click();
  await expect(page.getByRole("heading", { name: /Thanks/ })).toBeVisible();
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  expect(text).toContain("Project: Rivage");
  expect(text).toContain("Rent / Buy: Buy");
  expect(text).toContain("Source page: https://example.test/off-plan/rivage/");
});

test("main pages: keyword titles, one h1, linked from the menu and footer", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Reem Island Apartments for Rent & Sale | Abu Dhabi");
  await expect(page.locator("h1")).toHaveCount(1);
  expect(await page.content()).not.toMatch(/agent-led/i);
  const menu = await page.getByRole("navigation", { name: "Main" }).getByRole("link").evaluateAll((as) => as.map((a) => [a.textContent, a.getAttribute("href")]));
  expect(menu).toEqual([
    ["Home", "/"],
    ["Rent", "/apartments-for-rent/"],
    ["Buy", "/apartments-for-sale/"],
    ["Off-plan", "/off-plan/"],
    ["Towers", "/towers/"],
    ["Commercial", "/commercial-property/"],
    ["Guides", "/guides/"],
    ["Landlords", "/landlords/"],
    ["Contact", "/contact/"],
  ]);
  await expect(page.locator("footer").getByRole("link", { name: "contact@reemislandapartments.com" })).toHaveAttribute("href", "mailto:contact@reemislandapartments.com");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@graph"][1].email).toBe("contact@reemislandapartments.com");

  await checkPages(page, request, ["/towers/"], ["CollectionPage", "BreadcrumbList"]);
  await checkPages(page, request, ["/area-guide/"], ["WebPage", "BreadcrumbList"]);
  await expect(page.locator("main h2").first()).toBeVisible();
  for (const id of ["parks", "schools", "transport"]) await expect(page.locator(`#${id}`)).toHaveCount(1);

  // Every internal link on the main pages works.
  const internal = new Set<string>();
  for (const path of ["/", "/towers/", "/off-plan/", "/area-guide/", "/contact/", "/towers/sky-tower/", "/apartments-for-rent/", "/apartments-for-sale/2-bedroom/", "/guides/tamouh-reem-island/"]) {
    await page.goto(path);
    for (const href of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) internal.add(href.split("#")[0]);
  }
  for (const href of internal) expect((await request.get(href)).status(), href).toBe(200);
});

test("landlords: a page linked from the menu, home page and towers, and registrations reach the inbox", async ({ page, request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/landlords/</loc>");
  await checkPages(page, request, ["/landlords/"], ["WebPage", "Service", "BreadcrumbList", "FAQPage"]);
  await expect(page.locator("h1")).toHaveText("Rent out or sell your Reem Island property");
  await expect(page.getByRole("form", { name: "Landlord registration" })).toBeVisible();

  await page.goto("/");
  await page.locator("#landlords-band").locator("..").locator("..").getByRole("link", { name: /Rent out or sell your property/ }).click();
  await expect(page).toHaveURL(/\/landlords\/$/);

  // A tower page links to the form with the tower already chosen.
  await page.goto("/towers/sun-tower/");
  await page.getByRole("link", { name: "Register your property" }).click();
  await expect(page).toHaveURL(/\/landlords\/\?building=sun-tower$/);
  await expect(page.getByLabel("Building name")).toHaveValue("Sun Tower");

  await page.getByText("Sell", { exact: true }).click();
  await page.getByLabel("Bedrooms").selectOption("2 bedrooms");
  await page.getByLabel("Size (sq ft)").fill("abc");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter the size in square feet, such as 1250.")).toBeVisible();
  await page.getByLabel("Size (sq ft)").fill("1,450");
  await page.getByLabel("Current status").selectOption("Tenanted");
  await page.getByLabel("Furnishing").selectOption("Furnished");
  await page.getByLabel("Expected sale price (AED)").fill("2,100,000");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Residential · Sell", { exact: true })).toBeVisible();
  for (const line of ["Sun Tower", "2 bedrooms", "Tenanted · Furnished", "1,450 sq ft", "AED 2,100,000"])
    await expect(page.getByRole("form", { name: "Landlord registration" }).getByRole("listitem").filter({ hasText: new RegExp(`^${line}$`) })).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Test Owner");
  await page.getByLabel("Your role").selectOption("Authorised representative");
  await phoneField(page).fill("050 000 0009");
  await page.getByLabel("Additional information").fill("Unit 2304, sea view");
  await page.getByRole("button", { name: "Register My Property" }).dblclick();

  await expect(page.getByRole("heading", { name: "Thanks. We’ve received your property details." })).toBeFocused();
  expect(inbox).toHaveLength(1);
  expect(inbox[0].subject).toBe("Landlord: sell, residential, Sun Tower (Reem Island, Abu Dhabi)");
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  for (const line of [
    "New landlord registration",
    "Owner wants to: Sell",
    "Residential / Commercial: Residential",
    "Building: Sun Tower",
    "Bedrooms: 2 bedrooms",
    "Size: 1,450 sq ft",
    "Current status: Tenanted",
    "Furnishing: Furnished",
    "Expected sale price (AED): 2,100,000",
    "Contact is the: Authorised representative",
    "Name: Test Owner",
    "Mobile / WhatsApp: +971 50 000 0009 (AE)",
    "Additional information: Unit 2304, sea view",
    "Source page: https://example.test/landlords/?building=sun-tower",
  ])
    expect(text).toContain(line);
  const sent = await events(page);
  for (const name of ["landlord_form_start", "landlord_submitted"]) expect(sent.filter((e) => e === name)).toHaveLength(1);
  expect(await page.evaluate(() => JSON.stringify(window.dataLayer))).not.toMatch(/Test Owner|971|Sun Tower/);

  // contact.php checks landlord registrations itself.
  const data = { formType: "landlord", listing: "rent", category: "commercial", building: "Addax Tower", unit: "Office", occupancy: "Vacant", relationship: "Owner", name: "Api", email: "api@example.test", recaptchaToken: "t" };
  const post = async (change: object) => (await request.post("/contact.php", { data: { ...data, ...change } })).status();
  expect(await post({ building: "" })).toBe(422);
  expect(await post({ occupancy: "Empty" })).toBe(422);
  expect(await post({ size: "12345678" })).toBe(422);
  expect(await post({ listing: "buy" })).toBe(422);
  expect(await post({})).toBe(200);
  expect(inbox[1].subject).toBe("Landlord: rent out, commercial, Addax Tower (Reem Island, Abu Dhabi)");
  expect((inbox[1].text ?? "").replace(/\s+/g, " ")).toContain("Property type: Office");

});

test("landlords: the building name is required and the email has every detail", async ({ page }) => {
  await page.goto("/landlords/");
  await page.getByLabel("Bedrooms").selectOption("Studio");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter the building name.")).toBeVisible();
  await expect(page.getByLabel("Building name")).toBeFocused();
  await page.getByLabel("Building name").fill("Marina Blue Tower");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Email Check");
  await page.getByLabel("Email").fill("owner@example.test");
  await page.getByRole("button", { name: "Register My Property" }).click();

  await expect(page.getByRole("heading", { name: "Thanks. We’ve received your property details." })).toBeVisible();
  expect(inbox).toHaveLength(1);
  expect(inbox[0].subject).toBe("Landlord: rent out, residential, Marina Blue Tower (Reem Island, Abu Dhabi)");
  expect(inbox[0].replyTo?.text).toBe("owner@example.test");
  const text = (inbox[0].text ?? "").replace(/\s+/g, " ");
  for (const line of [
    "New landlord registration",
    "Owner wants to: Rent out",
    "Residential / Commercial: Residential",
    "Area: Reem Island, Abu Dhabi",
    "Building: Marina Blue Tower",
    "Bedrooms: Studio",
    "Size: Not given",
    "Current status: Vacant",
    "Furnishing: Unfurnished",
    "Expected annual rent (AED): Not given",
    "Contact is the: Owner",
    "Name: Email Check",
    "Mobile / WhatsApp: Not given",
    "Email: owner@example.test",
    "Additional information: None",
    "Source page: https://example.test/landlords/",
    "Sent from the landlord registration form",
  ])
    expect(text).toContain(line);
});
