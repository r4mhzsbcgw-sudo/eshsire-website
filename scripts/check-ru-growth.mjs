import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { randomUUID } from "node:crypto";

// Run against a local production build. All submitted customer data is synthetic.
// Set PLAYWRIGHT_MODULE when Playwright is provided outside the project's dependencies.
const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const output = await mkdtemp(join(tmpdir(), "eshsire-ru-check-"));
const token = randomUUID();
const records = new Map();
let rejectNext = true;
const receiver = createServer(async (request, response) => {
  try {
    assert.equal(request.headers.authorization, "Bearer " + token);
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const payload = JSON.parse(Buffer.concat(chunks));
    assert.equal(payload.test, true);
    assert.equal(request.headers["idempotency-key"], "test:" + payload.submissionId);
    assert.equal(payload.fields.email, "fixture@example.invalid");
    if (rejectNext) {
      rejectNext = false;
      response.writeHead(202, { "Content-Type": "application/json" }).end(JSON.stringify({
        stored: true, notificationQueued: true, submissionId: payload.submissionId, firstReceipt: true,
      }));
      return;
    }
    const firstReceipt = !records.has(payload.submissionId);
    if (!firstReceipt && JSON.stringify(records.get(payload.submissionId).payload) !== JSON.stringify(payload)) {
      response.writeHead(409).end();
      return;
    }
    if (firstReceipt) {
      records.set(payload.submissionId, { label: "[TEST]", payload, outbox: "test fixture only" });
      await writeFile(join(output, "synthetic-test-record.json"), JSON.stringify(records.get(payload.submissionId)));
    }
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({
      stored: true, notificationQueued: true, submissionId: payload.submissionId, firstReceipt,
    }));
  } catch {
    response.writeHead(500).end();
  }
});
receiver.listen(0, "127.0.0.1");
await once(receiver, "listening");
const port = process.env.RU_SMOKE_PORT ?? "3187";
const base = "http://127.0.0.1:" + port;
const environment = { ...process.env, RU_TEST_INQUIRY_RECEIVER_URL: "http://127.0.0.1:" + receiver.address().port, RU_TEST_INQUIRY_RECEIVER_TOKEN: token, RU_ANALYTICS_APPROVED: "1" };
delete environment.VERCEL_ENV;
const start = (port, env) => spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  env, stdio: ["ignore", "inherit", "inherit"],
});
const app = start(port, environment);
const lockedPort = Number(port) + 1;
const simulatedPort = Number(port) + 2;
const simulatedLiveEnvironment = {
  ...environment, VERCEL_ENV: "production",
  RU_INQUIRY_RECEIVER_URL: "https://receiver.example.invalid/qa", RU_INQUIRY_RECEIVER_TOKEN: token,
};
const lockedApp = start(lockedPort, { ...simulatedLiveEnvironment, RU_INQUIRY_RECEIVER_APPROVED: "", RU_ANALYTICS_APPROVED: "" });
const simulatedApp = start(simulatedPort, { ...simulatedLiveEnvironment, RU_INQUIRY_RECEIVER_APPROVED: "1" });
const lockedBase = "http://127.0.0.1:" + lockedPort;
const simulatedBase = "http://127.0.0.1:" + simulatedPort;

function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function ready(app, origin) {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(origin + "/ru")).ok) return; }
    catch {}
    if (app.exitCode != null) break;
    await wait(500);
  }
  throw new Error("Local Next build could not be served on " + origin);
}

let browser;
try {
  await Promise.all([[app, base], [lockedApp, lockedBase], [simulatedApp, simulatedBase]].map(([instance, origin]) => ready(instance, origin)));
  execFileSync(process.execPath, ["scripts/audit-ru-release.mjs", base], {
    env: { ...environment, RU_AUDIT_OUTPUT: join(output, "full-seo-audit.json") }, stdio: "inherit",
  });
  const canonicalOrigin = "https://www.eshsire.com";
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
  const ruPaths = urls.filter((url) => /^\/ru(?:\/|$)/.test(url.pathname)).map((url) => url.pathname);
  assert.equal(ruPaths.length, new Set(ruPaths).size);
  assert.ok(ruPaths.includes("/ru/lvt-flooring"));
  assert.deepEqual(urls.filter(url => url.pathname.endsWith("/lvt-flooring")).map(url => url.pathname).sort(), ["/en/lvt-flooring", "/ru/lvt-flooring"]);
  assert.ok(!urls.some(url => url.pathname === "/ru/privacy"));
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.match(robots, /Allow:\s*\//);
  const inventory = [];
  for (const path of ruPaths) {
    const res = await fetch(base + path, { redirect: "manual" });
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.match(html, /<html\b[^>]*lang="ru"/, path);
    assert.ok(!html.includes('content="noindex'), path);
    assert.ok(html.includes(`rel="canonical" href="${canonicalOrigin + path}"`), path);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path);
    const h1 = /<h1\b[^>]*>(.*?)<\/h1>/.exec(html)?.[1] ?? "";
    const title = /<title>(.*?)<\/title>/.exec(html)?.[1] ?? "";
    const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1] ?? "";
    assert.match(h1, /[А-Яа-яЁё]/, path);
    assert.match(title, /[А-Яа-яЁё]/, path);
    assert.match(description, /[А-Яа-яЁё]/, path);
    inventory.push({ path, title, description });
  }
  for (const locale of ["en", "ru"]) {
    const response = await fetch(base + "/" + locale + "/lvt-flooring");
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes('rel="canonical" href="' + canonicalOrigin + "/" + locale + '/lvt-flooring"'));
    const alternates = [...html.matchAll(/<link\b[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/gi)].map(m => [m[1], m[2]]).sort();
    assert.deepEqual(alternates, ["en", "ru"].map(lang => [lang, canonicalOrigin + "/" + lang + "/lvt-flooring"]));
    if (locale === "en") assert.match(html, /minimum order quantity \(MOQ\)/);
  }
  assert.equal((await fetch(base + "/es/lvt-flooring")).status, 404);
  assert.equal((await fetch(base + "/en/spc-flooring")).status, 200);
  assert.equal((await fetch(base + "/ru/projects/africa-distributor", { redirect: "manual" })).status, 308);
  await writeFile(join(output, "seo-inventory.json"), JSON.stringify(inventory, null, 2));

  browser = await chromium.launch({ channel: process.env.RU_BROWSER_CHANNEL ?? "msedge" });
  const mobile = await browser.newContext(devices["iPhone 13"]);
  // Exercise gtag calls and the consent gate without affecting external statistics.
  await mobile.route(/^https:\/\//, (route) => route.fulfill({ body: "", contentType: "application/javascript" }));
  const page = await mobile.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(lockedBase + "/");
  assert.equal(await page.evaluate(() => typeof window.gtag), "undefined");
  await page.getByRole("button", { name: "Allow Google Analytics" }).click();
  await page.waitForFunction(() => typeof window.gtag === "function");
  await page.getByRole("link", { name: /Русский/ }).click();
  await page.waitForURL(lockedBase + "/ru");
  assert.equal(await page.evaluate(() => typeof window.gtag), "undefined", "Russian page inherited another locale's gtag");
  await page.goto(lockedBase + "/ru/contact");
  await page.getByText("Форма временно недоступна.", { exact: false }).waitFor();
  assert.equal(await page.locator("#quote-form form").count(), 0);
  assert.equal(await page.evaluate(() => typeof window.gtag + "/" + typeof window.ym), "undefined/undefined");
  const locked = await mobile.request.post(lockedBase + "/api/ru-inquiries", { data: {} });
  assert.equal(locked.status(), 503);
  assert.deepEqual(await locked.json(), { ok: false, code: "receiver_unavailable" });
  await page.goto(base + "/ru?utm_source=yandex&utm_medium=cpc&utm_campaign=spc_test&utm_content=variant_a&yclid=1234567890123456789");
  await page.getByRole("link", { name: "Замковые покрытия SPC", exact: true }).click();
  await page.waitForURL("**/ru/spc-flooring");
  await page.getByRole("link", { name: "Клеевая и самоклеящаяся LVT" }).click();
  await page.waitForURL("**/ru/lvt-flooring");
  assert.equal(await page.locator("h1").count(), 1);
  const consent = page.getByRole("button", { name: "Разрешить Яндекс Метрику" });
  const metricaConfigured = await consent.count() > 0;
  if (metricaConfigured) {
    assert.equal(await page.evaluate(() => window.ym), undefined);
    await consent.click();
    await page.waitForFunction(() => window.ym?.a?.some((call) => call[2] === "product_page_view"));
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: join(output, "lvt-mobile.png"), fullPage: true, animations: "disabled" });
  await page.getByRole("link", { name: "Получить образцы", exact: true }).click();
  await page.waitForURL("**/ru/contact?product=lvt-flooring&intent=samples#quote-form");
  const field = (name) => page.locator(`[name="${name}"]`);
  await field("product").waitFor();
  assert.equal(await field("product").inputValue(), "lvt-flooring");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const leadCount = () => page.evaluate(() => (window.dataLayer ?? []).filter((event) => event[0] === "event" && event[1] === "generate_lead").length);
  await page.getByRole("button", { name: "Разрешить Google Analytics" }).click();
  await page.waitForFunction(() => typeof window.gtag === "function");
  await page.locator('aside a[href^="mailto:"]').evaluate((anchor) => {
    anchor.addEventListener("click", (event) => event.preventDefault(), { once: true });
    anchor.click();
  });
  assert.equal(await leadCount(), 0);
  assert.ok(await page.evaluate(() => window.dataLayer.some((event) => event[1] === "contact_click")));
  if (metricaConfigured) assert.ok(await page.evaluate(() => window.ym.a.some((call) => call[2] === "email_click")));
  if (metricaConfigured) {
    // Existing contact links plus a synthetic same-origin download hook, never a claimed real catalog.
    await page.evaluate(() => {
      for (const href of ["tel:", "https://wa.me/"]) {
        const anchor = [...document.querySelectorAll("aside a")].find(a => a.href.startsWith(href));
        if (!anchor) throw new Error("Missing contact link");
        anchor.addEventListener("click", event => event.preventDefault(), { once: true });
        anchor.click();
      }
      const catalog = document.createElement("a");
      catalog.href = "/fixture-catalog.pdf";
      catalog.setAttribute("data-catalog-download", "");
      catalog.addEventListener("click", event => event.preventDefault(), { once: true });
      document.body.append(catalog);
      catalog.click();
      catalog.remove();
    });
    const names = await page.evaluate(() => window.ym.a.filter(call => call[1] === "reachGoal").map(call => call[2]));
    for (const name of ["product_page_view", "email_click", "phone_click", "whatsapp_click", "catalog_download"]) assert.ok(names.includes(name), name);
    assert.equal(await leadCount(), 0);
  }
  for (const [name, value] of Object.entries({ name: "[TEST] Fixture", company: "Fixture LLC", country: "Тест", quantity: "250 м²", targetPort: "Тестовый город", email: "fixture@example.invalid" })) {
    await field(name).fill(value);
  }
  await field("acknowledged").check();
  const submit = page.getByRole("button", { name: "Отправить заявку" });
  await page.screenshot({ path: join(output, "inquiry-mobile.png"), fullPage: true, animations: "disabled" });
  let receipt = page.waitForResponse((response) => response.url().endsWith("/api/ru-inquiries"));
  await submit.click();
  const rejected = await receipt;
  assert.equal(rejected.status(), 503);
  await page.locator("#quote-form").getByRole("alert").waitFor();
  assert.equal(await field("email").inputValue(), "fixture@example.invalid");
  assert.equal(await leadCount(), 0);
  receipt = page.waitForResponse((response) => response.url().endsWith("/api/ru-inquiries"));
  await submit.click();
  const accepted = await receipt;
  assert.equal(accepted.request().postDataJSON().submissionId, rejected.request().postDataJSON().submissionId);
  assert.deepEqual(await accepted.json(), { ok: true, received: true, firstReceipt: true, test: true });
  await page.getByText("Тестовая заявка сохранена.", { exact: true }).waitFor();
  assert.equal(await leadCount(), 0, "Preview must not inflate GA4 key events");
  const saved = JSON.parse(await readFile(join(output, "synthetic-test-record.json"), "utf8"));
  assert.equal(saved.label, "[TEST]");
  assert.equal(saved.payload.fields.product, "lvt-flooring");
  assert.equal(saved.payload.intent, "samples");
  assert.deepEqual(saved.payload.attribution, { utm_source: "yandex", utm_medium: "cpc", utm_campaign: "spc_test", utm_content: "variant_a", yclid: "1234567890123456789" });
  const retryBody = accepted.request().postDataJSON();
  const repeat = await (await mobile.request.post(base + "/api/ru-inquiries", { data: retryBody })).json();
  assert.equal(repeat.firstReceipt, false);
  assert.equal(records.size, 1);
  assert.equal((await mobile.request.post(base + "/api/ru-inquiries", { data: { ...retryBody, website: "spam" } })).status(), 400);
  const conflict = await mobile.request.post(base + "/api/ru-inquiries", { data: { ...retryBody, quantity: "500 m2" } });
  assert.equal(conflict.status(), 409);
  assert.deepEqual(await conflict.json(), { ok: false, code: "receipt_conflict" });

  await page.goto(base + "/ru/contact?product=lvt-flooring&intent=samples");
  for (const [name, value] of Object.entries({ name: "[TEST] Fixture", company: "Fixture LLC", country: "Тест", quantity: "250 м²", targetPort: "Тестовый город", email: "fixture@example.invalid" })) await field(name).fill(value);
  await field("acknowledged").check();
  const timedOut = page.waitForRequest(request => request.url().endsWith("/api/ru-inquiries") && request.method() === "POST");
  await page.route("**/api/ru-inquiries", route => route.abort("timedout"), { times: 1 });
  await submit.click();
  const timedOutBody = (await timedOut).postDataJSON();
  await page.locator("#quote-form").getByRole("alert").waitFor();
  await page.route("**/api/ru-inquiries", route => route.abort("timedout"), { times: 1 });
  const unchangedRetry = page.waitForRequest(request => request.url().endsWith("/api/ru-inquiries") && request.method() === "POST");
  await submit.click();
  assert.equal((await unchangedRetry).postDataJSON().submissionId, timedOutBody.submissionId);
  await page.locator("#quote-form").getByRole("alert").waitFor();
  await field("quantity").fill("500 м²");
  await field("product").selectOption("dryback-lvt");
  await field("intent").selectOption("price");
  await field("whatsapp").fill("+12025550101");
  receipt = page.waitForResponse(response => response.url().endsWith("/api/ru-inquiries"));
  await submit.click();
  const edited = await receipt;
  const editedBody = edited.request().postDataJSON();
  assert.notEqual(editedBody.submissionId, timedOutBody.submissionId);
  assert.equal(editedBody.intent, "price");
  assert.equal(editedBody.product, "dryback-lvt");
  assert.equal((await edited.json()).firstReceipt, true);
  assert.equal(records.size, 2);

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const fallback = await noJs.newPage();
  await fallback.goto(base + "/ru/contact?product=lvt-flooring");
  const form = fallback.locator("#quote-form form");
  assert.equal(await form.getAttribute("method"), "post");
  assert.equal(await form.getAttribute("action"), "/api/ru-inquiries");
  for (const [name, value] of Object.entries({ name: "[TEST] Fixture", company: "Fixture LLC", country: "Тест", quantity: "250 м²", targetPort: "Тестовый город", email: "fixture@example.invalid" })) {
    await fallback.locator(`[name="${name}"]`).fill(value);
  }
  await fallback.locator('[name="acknowledged"]').check({ force: true });
  const native = fallback.waitForRequest(base + "/api/ru-inquiries");
  await fallback.getByRole("button", { name: "Отправить заявку" }).click({ force: true });
  assert.equal((await native).method(), "POST");
  assert.equal(new URL((await native).url()).search, "");
  assert.equal(records.size, 2);
  await noJs.close();

  // Isolated browser simulation of the live receipt, never sent to Google/Yandex.
  await page.goto(simulatedBase + "/ru/contact?product=lvt-flooring&diagnostic=fixture%40example.invalid");
  assert.equal(await page.evaluate(() => typeof window.gtag), "undefined");
  await page.getByRole("button", { name: "Разрешить Google Analytics" }).click();
  if (metricaConfigured) await page.getByRole("button", { name: "Разрешить Яндекс Метрику" }).click();
  let firstReceipt = true;
  await page.route("**/api/ru-inquiries", (route) => route.fulfill({ json: { ok: true, received: true, firstReceipt, test: false } }));
  for (const expected of [1, 0]) {
    await page.reload();
    for (const [name, value] of Object.entries({ name: "[TEST] Fixture", company: "Fixture LLC", country: "Тест", quantity: "250 м²", targetPort: "Тестовый город", email: "fixture@example.invalid" })) await field(name).fill(value);
    await field("acknowledged").check();
    await page.waitForFunction(() => typeof window.gtag === "function");
    await submit.click();
    await page.getByText("Заявка принята.", { exact: false }).waitFor();
    assert.equal(await leadCount(), expected);
    const frames = await page.evaluate(() => JSON.stringify([window.dataLayer ?? [], window.ym?.a ?? []]));
    assert.doesNotMatch(frames, /diagnostic|fixture@example|fixture%40|250 м²/);
    if (metricaConfigured) assert.equal(await page.evaluate(() => (window.ym.a ?? []).filter((call) => call[2] === "lead_submit_success").length), expected);
    firstReceipt = false;
  }

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.route("https://www.googletagmanager.com/**", (route) => route.fulfill({ body: "", contentType: "application/javascript" }));
  for (const path of ["/ru", "/ru/spc-flooring", "/ru/spc-flooring-for-distributors", "/ru/lvt-flooring", "/ru/contact"]) {
    await desktop.goto(base + path);
    assert.ok(await desktop.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  }
  await desktop.goto(base + "/ru/lvt-flooring");
  await desktop.getByRole("combobox", { name: "Выбрать язык" }).selectOption("en");
  await desktop.waitForURL("**/en/lvt-flooring");
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ indexedRussianRoutes: ruPaths.length, mobile: "iPhone 13", desktop: "1440×900", persistedTestRecords: records.size, liveReceiptSimulation: 1, duplicateOrContactClick: 0, metricaGoalSimulation: metricaConfigured, output }));
} finally {
  await browser?.close();
  app.kill();
  lockedApp.kill();
  simulatedApp.kill();
  receiver.close();
}
