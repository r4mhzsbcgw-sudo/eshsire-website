// Traverse only same-locale, numbered archive links. Works without JavaScript.
export async function readBlogArchives(locale, readPath) {
  const first = "/" + locale + "/blog";
  const pending = [first], pages = new Map(), articles = new Set();
  while (pending.length) {
    const path = pending.shift();
    if (pages.has(path)) continue;
    if (pages.size > 1000) throw new Error("Unbounded blog archive: " + locale);
    const html = await readPath(path);
    pages.set(path, html);
    for (const [, raw] of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      const href = raw.replaceAll("&amp;", "&");
      if (new RegExp("^/" + locale + "/blog/[^/?#]+$").test(href)) articles.add(href);
      if (new RegExp("^/" + locale + "/blog\\?page=[1-9]\\d*$").test(href) && !pages.has(href) && !pending.includes(href)) pending.push(href);
    }
  }
  return { pages, articles };
}
