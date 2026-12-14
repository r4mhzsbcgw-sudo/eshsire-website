// Manual pre-release gate. Run against the built candidate, never POST customer data.
// node scripts/check-lead-continuity.mjs http://127.0.0.1:3000 [baseline origin]
// A clean result still requires independent mailbox and real-device verification.
import parser from "next/dist/compiled/node-html-parser/index.js";
const [candidate, live = "https://www.eshsire.com"] = process.argv.slice(2).map(x => new URL(x).origin);
if (!candidate || candidate === live) throw Error("Two distinct origins required");
const locales = ["en","zh","ar","de","es","fr","he","id","it","ja","ko","pt","ru","th","tr","vi"];
const paths = [...locales.flatMap(lang => ["/" + lang, "/" + lang + "/contact"]),
  "/ru/blog", "/ru/spc-flooring-for-distributors"];
async function channels(origin, path) {
  const res = await fetch(origin + path, { redirect: "error", signal: AbortSignal.timeout(12000) });
  if (res.status !== 200) throw Error("HTTP " + res.status);
  const root = parser.parse(await res.text());
  if (origin === candidate && !root.querySelector("h1")) throw Error("Unexpected page");
  const links = root.querySelectorAll("a[href]").map(a => a.getAttribute("href"));
  const result = new Set();
  for (const href of links) {
    if (/^mailto:/i.test(href)) result.add(href.split("?")[0].toLowerCase());
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      const url = new URL(href);
      const number = (url.searchParams.get("phone") || url.pathname).replace(/\D/g, "");
      if (number) result.add("WhatsApp " + number);
    }
    if (path === "/ru/contact" && /^https:\/\/lead-api\.eshsire\.com\//.test(href)) result.add("quote");
  }
  if (root.querySelector('form [name="productInterest"]') && root.querySelector('form [name="message"]')) result.add("quote");
  return result;
}
for (const path of paths) {
  try {
    const [before, after] = await Promise.all([channels(live, path), channels(candidate, path)]);
    if (!before.size || !after.size) throw Error("No direct channel found");
    if (!after.has("mailto:jason@eshsiregroup.com") || !after.has("WhatsApp 8615313057097")) {
      throw Error("Missing approved sales contact");
    }
    const missing = [...before].filter(key => !after.has(key));
    if (missing.length) throw Error("Lost " + missing.join(", "));
    console.log(path, "OK");
  } catch (err) {
    console.error(path, err.message);
    process.exitCode = 1;
  }
}
