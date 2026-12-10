# Phase 1 technical SEO

Local source audit, 2026-12-10. No deployment or production crawl.

| Finding | Change |
| --- | --- |
| Article metadata inherited all indexable site locales. Published English queue posts have no localized registry entries, and middleware redirects localized requests to English. | Emit article alternates only for visible same-slug posts in the blog sitemap locales. Single-language articles retain only their self-canonical. Russian articles remain a separate catalog. |
| Blog directory metadata advertised FR/AR despite their absence from the blog sitemap. | Share the existing EN/ZH/ES/RU directory locale list with metadata generation. No expansion of the sitemap or change to release timing. |
| English slug-specific descriptions could override localized descriptions. Breadcrumbs inferred article names from URL slugs. | Use the resolved non-English description and actual article title for the breadcrumb. Article schema already identifies the self-canonical page. |
| Russian daily wall-panel articles inherited an SPC-only related-products section. | Link those posts to the Russian wall-panel catalog and supplier page. Keep flooring resources for flooring posts. |

## Verification

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit --incremental false` passed.
- `node scripts/check-russian-blog.mjs`: 30 articles validated; local scheduling checks passed.
- `node scripts/check-blog-inventory.mjs`: no duplicate queue slugs; critical inventory warning, 13 complete future days through December 23.
- HTTP regression check added to `scripts/verify-sitemap.mjs`: published English-only queue pages must not advertise another language URL. Run against the integrated build; a rendered crawl was not part of this local pass.

## Remaining risk

The non-Russian registry builds ZH/ES articles by applying metadata overrides to English bodies. A matching slug is evidence of an available route, not a verified translation. Review translation coverage before expanding indexation; no bulk redirects or deindexing in this pass. FR/AR blog URLs are not in the sitemap, but omission alone does not prevent indexing.
