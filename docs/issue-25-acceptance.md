# Issue #25 integrated acceptance — 2026-12-16

## Candidate and safety

Independent candidate branch: `codex/acquisition-25`, based on PR #24 HEAD `20b83e94f23fda533aebf3f4a39107c233740a53`; latest main inspected: `3b71a9aca9887427cab409471b16beb9815d74ec`. PR #24 fixes are retained rather than reimplemented. PR #22 is not merged or edited. Production merge, configuration, DNS, ads, database and notification destinations are unchanged. Only a Draft review candidate is authorized.

## Implemented

- Server-rendered, numbered 24-article archives replace the 252-card English directory. Every article remains linked; self-canonical query pages, page-one links, invalid/out-of-range 404s; no cross-language numbered alternates with mismatched inventories. Existing article URLs, dates, release guards, sitemap and verification files unchanged.
- Blog quote CTAs retain product selection and pass an article slug. Contact page resolves only a currently public same-language article, then includes its path in the existing receipt source field. Arbitrary referrers, free text and unpublished slugs are rejected; no extra cookies/session storage.
- Required fields remain unchanged. Non-required quantity, port, OEM and target-price fields are collapsible; persistent translated labels and input retention remain. Form start, validation and delivery failure are non-conversion diagnostics. Only first confirmed, non-test receipt emits generate_lead; Russian consent/approval and Preview isolation are retained.
- Source article analytics is path-only and syntax-constrained, never buyer contact information. Webhook success logs no longer include untrusted source text.
- Localized article category labels; English factory/OEM metadata now matches the flooring and wall-panel range without unsupported capacity/certification claims.
- Automated master ledger includes every sitemap URL, numbered archive and remaining ten-language commercial entries, HTML size, metadata, locale, headings, product/quote paths, date, image sources/alt, internal link/asset checks and explicit separate editorial/account statuses.

## Verification status (updated with actual results before delivery)

First local build and ESLint/TypeScript passed. First master ledger: 729 routes, 469 sitemap URLs, 319 articles, 183 image files, 826 internal link targets; no route/asset/link errors. Six-language discovery: 252 EN / 20 ZH / 18 ES / 4 FR / 6 AR / 19 RU articles; 1,378 language edges. Russian audit: 44 sitemap pages, 185 language edges, 63 legacy redirects, unchanged Yandex verification hash. PGlite isolated tests and three publication inventory tests passed. These preliminary results are not final-commit or Preview acceptance.

## Explicit unfinished work / external gates

1. Full semantic/native editorial review of all 319 article/image/claim pairs is not certified by HTML checks. Ledger warnings are a review queue, not proof of low search quality; no bulk deletion, unreviewed rewrites or silent publishing changes. Domain approval must reconcile model-specific reports, image provenance and unique buyer intent. Content needing code/editorial work is not mislabeled as an account blocker.
2. Current URL-by-URL Google/Yandex index state and query matching need authorized account exports/access. Historical 58/426 coverage cannot be applied to current 469 URLs. No ranking/traffic promise.
3. Russian ISP/mobile/cable reachability and mirror deployment need approved Russian infrastructure and field vantage; not inferred from this network.
4. Approved real inquiry receipt, one downstream CRM/notification record and actual production GA4/Metrica goal configuration need separate authorization/accounts. Local intercepted tests do not certify these.
5. Global channel currently uses acknowledged email/webhook and in-process deduplication, not the Russian durable PostgreSQL outbox. Cross-instance exactly-once durability for the global channel is not established; do not replace its destination without migration/operational approval.
6. Final release requires visual/user acceptance and rollback/production authorization. No production release in this candidate.

## Reproduce / evidence

`npm ci && npm run build && npm run lint && npm run typecheck`.

`node scripts/sitewide-board-qa.mjs` generates local screenshots, SEO audits and `artifacts/sitewide-board-qa/acquisition/url-ledger.{json,csv}`. Run `node scripts/acquisition-browser-qa.mjs` for attributed three-locale desktop/mobile failure journeys and no-JS archive checks. Tests intercept inquiry requests; no customer mail.

`node scripts/acquisition-mobile-benchmark.mjs <local-base> <output.json>`: three cold-context runs per route, 390×844, CPU ×4, 150 ms latency, 200 kB/s download; third parties blocked. LCP/CLS are lab observations, not Russian network/field CWV or INP.

Pagination follows [Google's crawlable pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading). A spoofed Yandex user agent is not evidence of actual crawler access; [verify reverse and forward DNS or use Webmaster](https://yandex.com/support/webmaster/en/robot-workings/check-yandex-robots).

## Post-release measurement (not yet activated)

Release owner snapshots the prior deployment and rollback reference before activation. At activation compare old/new sitemap, redirects, verification hashes and approved controlled receipt. At day 7/14/28 export cohort URL, Google/Yandex discovered/crawled/indexed/excluded status and reason, query/page impressions, clicks, CTR and rank; join language/product/source path with accepted unique receipts, separately sales-qualified leads. Availability/crawl/false-conversion and receipt-delivery alerts require approved deployed operators. No invented target values or automatic account changes.
