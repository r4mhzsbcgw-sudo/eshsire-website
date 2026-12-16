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

## Verification status

First local build and ESLint/TypeScript passed. First master ledger: 729 routes, 469 sitemap URLs, 319 articles, 183 image files, 826 internal link targets; no route/asset/link errors. Six-language discovery: 252 EN / 20 ZH / 18 ES / 4 FR / 6 AR / 19 RU articles; 1,378 language edges. Russian audit: 44 sitemap pages, 185 language edges, 63 legacy redirects, unchanged Yandex verification hash. PGlite isolated tests and three publication inventory tests passed. These preliminary results are not final-commit or Preview acceptance.

### 2026-12-17 continuation (Beijing time)

- Source implementation revision: `5798c2cf1454385c0a4a4daeb0d814e6154fbdd7`. Build, ESLint and TypeScript passed locally and in CI; full npm audit and runtime-only audit both report zero known advisories after semver 6.3.2 development-only patch.
- Final expanded local ledger: **1,901** routes, including **473** sitemap URLs, **323** articles, 10 additional archives, 1,168 technical/legacy entries and ten non-indexed locale commercial sets. **184** image files and **830** internal-link targets; zero HTTP/canonical/asset/redirect errors or duplicate exact article bodies. Article sitemap lastmod equals visible Article JSON-LD dateModified. Full semantic similarity/quality is not inferred from an exact hash.
- Counts changed across Beijing midnight: the existing approved factory-editorial series releases in EN/ZH/AR/RU independently of the older queue hold. This candidate does not alter either mechanism, dates or approvals. Snapshot on Dec 16 was 469/319; Dec 17 is 473/323. Keep separate denominators and timestamps.
- At `98d1c98`, [complete browser acceptance CI](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49839994052) passed. [Download its actual local-build screenshot artifact](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49839994052/artifacts/17020653789). Local full run also opened 605 pages, captured 448 screenshots at 1440/1366/768/390, checked 128 application routes and 843 HTTP links, with zero problems. Do not relabel those files as Preview screenshots or as a different build SHA.
- At `5798c2c`, [PostgreSQL 16 Docker CI](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49841780354) passed: actual pg.Pool concurrency, one first receipt, changed-payload conflict, locked-row skipping, three workers, quota cleanup, dump/restore of nine synthetic leads and sent notifications. This is not production Russian database verification.
- Actual local Next API to isolated HTTP receiver passed: validation/honeypot never deliver, negative acknowledgement gives 503, retry succeeds, concurrent same-instance submission delivers one record, duplicate returns original receipt ID, changed product is not silently discarded, article source and reply contact arrive. No email credential or real customer data used. Same-instance dedupe cache now stores digests and minimal receipt metadata, not raw message keys.
- EN/RU/AR, 1440/390 journeys passed; visible labels, correct product/source, failed-input retention and fallback email. No-JS archives and invalid pagination 404 passed. Intercepted Russian analytics: no script/attribution before consent; contact/failure/duplicate/test each zero conversions; first receipt one GA4 generate_lead and one Metrica lead goal; withdrawal stops goals and clears attribution. Preview-mode all-language isolation gate remains in place.
- Protected Preview `https://eshsire-website-h13ex9znj-eshsire.vercel.app` is READY for `5798c2c`. Prior candidate protected HTTP sample (8 URLs) returned 200, expected canonical, noindex headers and no third-party analytics script. CLI is logged out; browser-extension acquisition times out and native window capture reports minimized. **No online browser visual pass is claimed**; no SSO protection disabled.
- Later screenshot CI `49841780370` reached build/lint/typecheck/isolation/HTTP-fixture success, but was cancelled at its 18-minute job limit after browser installation consumed 13 minutes. This is NOT a test pass. QA timeout is now 45 minutes with npm/browser caches; repeat on the final candidate.
- Baseline/current local mobile lab (three runs each, common 390px/CPU×4/150ms/200kB/s settings): English archive HTML **798,998 → 148,596 bytes** (81.4% smaller), 252 → 24 cards; observed LCP medians 2,412 → 2,248 ms. These initial concurrent host runs are noisy, not evidence of a field performance gain; repeat serially before a performance release gate. RU home/product/contact measurements and raw settings are included in the local evidence package, with no claim about Moscow connectivity or INP.
- Current source-claims scan: 451 files, zero configured violations. Manual image/layout sampling: desktop EN product grid, AR RTL grid, AR/RU/EN mobile quote/failure journeys. This is a sample, not approval of every editorial image or claim.

### Editorial and account gates remain open

The ledger flags **277 short-body review candidates** using a diagnostic 1,800-character threshold. This is not a Google minimum length, a ranking criterion or an automatic noindex/delete instruction. No mass filler was added. Native intent, unique buyer value, model-report evidence and all editorial image semantics still require per-article editorial work; the issue is intentionally not closed.

Read-only connection discovery found only existing Facebook accounts. GSC, GA4 and Metrica are not connected through Windsor; authorization responses also report the Free-plan account limit already exceeded (2 of 1). Do not delete/replace ad accounts or upgrade the plan automatically. Existing visible dashboard tabs are not evidence of their current data: extension read timed out, and native read could not reliably activate/select the report. Request an authorized export or restored read-only session. No actual indexing or sales-qualified lead counts are invented.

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
