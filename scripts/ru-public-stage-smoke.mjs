import assert from "node:assert/strict";
const base = new URL(process.argv[2] ?? "https://ru-test.eshsire.com");
const loopback = base.protocol === "http:" && base.hostname === "127.0.0.1";
assert.ok(base.protocol === "https:" || loopback, "HTTPS required except loopback smoke");
const request = (path, options) => fetch(new URL(path, base), {
  redirect: "manual", signal: AbortSignal.timeout(20_000), ...options,
});
const publicPaths = ["/ru", "/ru/spc-flooring", "/ru/lvt-flooring", "/ru/contact", "/ru/blog"];
if (base.hostname === "ru.eshsire.com") {
  const root = await request("/");
  assert.equal(root.status, 302);
  assert.equal(root.headers.get("location"), "https://ru.eshsire.com/ru");
  const language = await request("/en");
  assert.equal(language.status, 302);
  assert.equal(language.headers.get("location"), "https://www.eshsire.com/en");
}
for (const path of publicPaths) {
  const res = await request(path);
  assert.equal(res.status, 200, path);
  const body = await res.text();
  assert.match(res.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.match(body, /<\/html>/i);
  assert.doesNotMatch(body, /<script[^>]+src=["']https:\/\/(?:www\.googletagmanager\.com|mc\.yandex\.ru)/i);
}
const robots = await request("/robots.txt");
assert.equal(robots.status, 200);
assert.match(await robots.text(), base.hostname === "ru.eshsire.com" ? /^User-agent: \*\r?\nAllow: \/\r?\nDisallow: \/api\/\s*$/ : /^User-agent: \*\r?\nDisallow: \/\s*$/);
assert.equal((await request("/sitemap.xml")).status, 404);
for (const path of ["/api/inquiries", "/api/leads"]) {
  const res = await request(path, {method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
  assert.equal(res.status, 503, path);
  assert.deepEqual(await res.json(), {ok:false,userMessage:"delivery_failed"});
}
assert.equal((await request("/ru/contact", {method:"POST"})).status, 405);
const image = await request("/images/home/carousel/homepage-hero-01-factory-display.webp");
assert.equal(image.status, 200);
assert.match(image.headers.get("content-type") ?? "", /^image\//);
assert.ok((await image.arrayBuffer()).byteLength > 0);
console.log(JSON.stringify({origin:base.origin, mode:loopback?"loopback HTTP":"public HTTPS",pages:publicPaths.length, robots:base.hostname==="ru.eshsire.com"?"crawl allowed, index blocked by header":"disallow all",sitemap:404,inquiries:503,leadApi:503, image:"loaded"}));
