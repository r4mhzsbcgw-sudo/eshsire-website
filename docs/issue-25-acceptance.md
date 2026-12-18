# Issue #25 unified acceptance record — 2026-12-17 (Asia/Shanghai)

## 2026-12-18 editorial completion candidate — final gates pending

- The 71 remaining English and 25 remaining Russian revisions have now been authored and serialized. The full queue consists of 264 independently revised English records (232 eligible under the existing hold) and 30 Russian daily records, including explicit target queries and product-interest associations. Russian word counts are 650–845. The original URL, approval and publication metadata assertions pass. Draft query intent is not Search Console or Webmaster demand evidence.
- Source long-paragraph independence checks: 0 affected EN queue (264), RU daily (30), factory editions (120) and buyer editions (62). Additionally, 16 individually rewritten historical English source articles replace repetitive generated material without changing historical slug, publication date or slot. Native buyer editions retain their existing localized copy; the new English reference-photo captions have localized equivalents where used. A real supplied LVT sample now supplements the SPC hero in the wholesale comparison article.
- The raw cross-source diagnostic still includes unused historical generated editions: its last observed run reported 381 exact groups, 1,232 near pairs and 153 punctuation-equivalent pairs, no English groups and no duplicate explicit target query groups. This is still a FAIL, not a content approval. The raw gate has not been disabled. A new separate rendered-sitemap audit uses authored prose and equivalent five-word overlap criteria to determine whether such text is actually served. No pages have been withdrawn or noindexed to clear duplication.
- The expanded article-browser QA checks all 294 queue entries for expected HTTP status and sitemap inclusion, and checks actual image paths/alt, explicit product-specific inquiry links and four viewports for the currently public entries. Frozen entries must remain 404 and absent from the sitemap; they are not represented as live screenshots. All recent source edits require fresh CI and browser evidence; older links below are historical only.
- The original PR #26 branch remains the only target; no changes to main, PR #22, production DNS, environment, delivery routes or live analytics. External account, real model/report evidence and online Preview access remain separately tracked.

## Retest after the inquiry classification changes — not release-ready

- Previous commit `89e384a` failed blog discovery because UV marble had no other public article with its exact inquiry category. The fix separates recommendation affinity (e.g. UV and the broader wall-panel family) from the precise quote interest. It searches only currently visible, same-language articles and never uses the reading family to preselect an inquiry.
- At exact `34cfeaa303c4a056e28a19eb40885597f214ed47`, local build/lint/typecheck and discovery passed (473 sitemap entries, 1,398 language associations). The previous UV regression was reproduced in CI and the corrected local route showed a UV inquiry plus related reading. [Browser, sitemap and acquisition CI passed](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/50024865680/job/154207349144); [PostgreSQL 16 CI passed](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/50024865722). Isolated local browser/API/receiver evidence at that SHA contains 308 completed synthetic checks and receipts; no real email or cross-instance exactly-once claim.
- The same SHA's [editorial gate failed](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/50024865680/job/154207349911). The screenshot job does not overrule it.
- In this continuation, the English queue reached 113 authored guides, with independent questions for document scope, revised-model reorder acceptance and decor assortment decisions. Two further Russian guides now cover hotel pilot acceptance and shipment-release QC. The Russian source renderer and length/checklist checks passed with 5 authored revisions and unchanged protected release metadata. At this snapshot **151 English and 25 Russian entries remain without authored revisions**; the exact-paragraph diagnostic still finds **150 English and 25 Russian entries**. The cross-language quality/imagery review is not complete. The technical results above belong to the preceding code and English-content SHA, not the subsequent Russian-content commit.
- Production and PR #22 were not changed; historical URLs, schedule and freeze remain. No real customer or statistical events were sent.

## Current editorial continuation — NOT READY FOR FINAL ACCEPTANCE

Implementation under test: `03b8894dbf8505fcc042592d5f1b52c52b8727fc`, branch `codex/acquisition-25`, existing Draft PR #26. The historical evidence below is retained with its original SHA; it must not be treated as validation of newer changes.

Read the complete [new paragraph audit](https://github.com/r4mhzsbcgw-sudo/eshsire-website/issues/25#issuecomment-7792362857), including the 232-public-article denominator, all 264 queue entries, Russian findings, image and editorial requirements. Its rule is now reproduced in `scripts/audit-editorial-independence.mjs`: normalize case/whitespace, compare non-heading paragraphs of at least 90 characters across distinct slugs. This is a review signal, not proof of plagiarism, a search-engine penalty or indexing status.

### Actual changes, not a proposed plan

- Separately authored **70 English guides**: technical choices (10), factory/evidence (10), logistics (10), OEM/channel decisions (10), wall-panel basics (10), project selection (10), first-order/ceiling decisions (10). Authored records are `content/blog/revisions/en-01-technical.json` through `en-07-first-order-and-ceilings.json`; actual rendered content is serialized into `content/blog/blogQueue.en.json`. Each has a distinct purchasing decision, procedure, usable checklist/table, stop condition and model-specific evidence request. No synonym replacement, fabricated test result, tariff, current stock or customer case was used.
- **Three Russian daily articles** rewritten: price comparison, five sample checks and IXPE selection. Topic-specific paragraphs replace the shared baseline sections while retaining the original unique material and worksheets. Original URLs, titles and release fields are protected. `content/blog/revisions/ru-paragraphs.json` and `scripts/render-russian-editorial-revisions.mjs` preserve a reproducible authored source; the queue contains the actual new text. All 30 remain within the existing 650–900 Russian-word gate.
- Reviewed existing imagery individually, recorded provenance and limitations in `content/blog/revisions/image-review.json`, and pinned each revised article's assignment. Marble-look uses a decorative finish display; ceiling articles use the existing ceiling-section presentation; profile articles use actual profile samples. No unrelated SPC/LVT substitution, new generated factory picture, stock quantity or model certification is inferred. Manufacturing/loading references are explicitly context, not evidence of a particular buyer's batch. Limitations are visible as hero captions.
- **Rendered regression found and fixed a real image bug**: `getBlogImageAssignment()` rejected an explicit hero when the body-image list was empty and silently substituted its topic pool, including unrelated body images. It now respects an intentional empty list. The browser check verifies the loaded image URL and alt, not just file existence. Previous `c0d1495` screenshots exposed this bug even though the earlier weak browser assertions passed; those are NOT accepted image evidence.
- Removed repeated opening-paragraph FAQ padding from revised entries. Future FAQs require separately authored question/answer fields; a source assertion rejects copying a body paragraph into the FAQ. Normalized/deduplicated related product links and supplied readable labels for the application/quote destinations. Revised links use the existing distributor route, not a nonexistent wholesale alias.
- `scripts/check-editorial-revisions.mjs` produces all **264 EN + 30 RU** source review rows, including pending articles, question, page associations, image evidence, CTA and explicit pending rendered/semantic statuses. It asserts protected publication metadata against the committed baseline. No future article is linked as if public; the editorial hold is not removed.
- Added a separate blocking `editorial-independence` CI job and per-article browser artifacts to the existing acceptance workflow. The strict content gate currently FAILS, correctly. Technical screenshot success must not override that failure.

### Content acceptance is still incomplete

| Scope | Baseline affected articles | Current affected articles | Result |
| --- | ---: | ---: | --- |
| English currently public queue, 232 | 231 | 161 | FAIL: remaining shared paragraphs |
| English complete queue, 264 | 263 | 193 | FAIL: remaining shared paragraphs |
| Russian complete daily queue, 30 | 30 | 27 | FAIL: remaining shared paragraphs |
| Factory editorial, 120 language versions | independently rechecked | 0 | Exact long-paragraph rule only |
| Buyer editions, 62 language versions | independently rechecked | 0 | Exact long-paragraph rule only |

**194 English entries have not received an authored revision** (including an original entry without this exact-reuse finding); 27 Russian entries remain unrevised. This is unfinished internal editorial work, NOT an account/resource blocker. All other article versions, product/procurement pages and the revised guides still require final semantic/native-language, factual and image acceptance. No full-content, search-intent or all-image pass is claimed. Diagnostic short-body warnings are not an instruction to add filler or remove/noindex valid URLs. The per-URL HTML/SEO ledger and source ledger have separate statuses.

### Current technical evidence

- Build, ESLint and TypeScript on the current implementation: PASS locally and in the exact-SHA CI technical job. Runtime-only npm audit: zero known advisories in the database used by this run; not a guarantee against unknown vulnerabilities. Next emits the existing middleware-convention deprecation warning; migration is not claimed here.
- Source serialization/publication protection: 70 English revisions checked; all 264 English and 30 Russian historical metadata retained. Russian length/checklist gate: PASS. Configured public-claims scan: no configured violations; not legal or model certification.
- Exact `03b8894` [CI technical/screenshots job passed](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139856/job/154003015901): 605 opened pages, 448 site screenshots at 1440/1366/768/390, 128 application routes, 843 HTTP targets, zero reported problems. Downloaded its artifact and independently read `results.json` to verify SHA and counts. [Full site screenshots and URL ledgers ZIP](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139856/artifacts/17075481703).
- Repeat local full run at the same SHA also passed with those counts. Current master ledger: **1,901 URLs**, **473 sitemap URLs**, **323 public articles**, **186 asset paths**, **831 internal-link targets**, no configured technical/asset/link errors. Discovery checked 1,398 language associations; Russian release check covered 45 sitemap pages, 190 language associations and 63 legacy redirects, LVT 200 and unchanged Yandex verification hash. The separate search-integration check reported zero broken/nonreciprocal language associations and zero missing alt. These checks do not certify native prose, image semantics, query demand or actual indexing.
- Revised article browser test passed locally and in that CI job: **73 articles × four widths = 292 checks/screenshots**, zero failures, actual reviewed hero path/alt verified. [Per-article screenshots ZIP](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139856/artifacts/17076250626). Local copy `artifacts/issue-25-editorial-03b8894.zip`, SHA256 `A7B39418E16D18747EE3E395BB686FBE4B8626AFD9F270817C407E0FF392F597`. Manual visual sampling rechecked the corrected marble-look mobile image/caption and the ceiling presentation on desktop. All screenshot origins are isolated local production builds, **not Vercel screenshots**; browser fixtures block third-party traffic. No claim of inspecting every screenshot manually.
- The same workflow's [editorial-independence job FAILED](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139856/job/154003016224), as it must while the above unresolved findings remain. Overall workflow is NOT green. [Download complete source/paragraph ledgers](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139856/artifacts/17075425498). Passing the separate technical job does not satisfy the content gate.
- Previous `c0d1495` technical run opened 605 pages/448 screenshots at 1440/1366/768/390, checked 128 application routes and 843 HTTP targets, plus 1,901-route master ledger/473 sitemap URLs/323 public articles. Zero HTTP/SEO/asset-link failures, but the visual image mismatch above invalidates its editorial image acceptance. It is explicitly superseded for the image fix.
- Mock receiver: validation/honeypot, negative acknowledgement 503, retry, duplicate original receipt, changed-product preservation, source and reply-contact delivery passed; no real email. In-process/global cross-instance exactly-once is **NOT PROVEN**. PGlite isolated test passed; it is not PostgreSQL production testing.
- Repeated current implementation consent/analytics fixture passed: no analytics/attribution before consent, contact/failure/duplicate/test each zero conversion, first confirmed receipt one GA4 generate_lead and one Metrica lead goal, revocation stops goals. Six EN/RU/AR desktop/mobile journeys passed source/product linkage, input retention, fallback contact and no-JS discovery. These are network-intercepted fixtures, not real account events or live notification receipts.
- PostgreSQL 16 Docker CI at exact `03b8894`: [actual successful run](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/49963139894). Real PostgreSQL integration is distinct from local PGlite, and neither verifies the not-yet-approved Russian production infrastructure.
- Protected Preview `https://eshsire-website-9xgn12nj9-eshsire.vercel.app`: **READY**, exact `03b8894`, Preview target only. Authenticated HTTP checked the revised marble-look page: 200, reviewed `line-uv.jpg` rendered, repeated FAQ absent, production canonical retained, `x-robots-tag: noindex, nofollow`. HTML robots remains index/follow; the overriding HTTP noindex header is present. No GA4/Metrica external script in that returned HTML. This is **not an online browser/network or online visual pass**. SSO protection was not disabled. Deployment inspection followed the deployment and protected-access skills, using existing authenticated Vercel access only.
- Seven further protected HTTP checks (two revised RU articles, EN ceiling guide, RU LVT, RU contact, AR and DE home) each returned 200, correct lang/canonical and noindex header, with no external GA4/Metrica script in the returned HTML. Evidence: local `artifacts/editorial-25/protected-preview-http.json`. This still does not establish browser network behaviour or online visuals.
- Existing publication inventory warns CRITICAL: 14 complete future English publishing days, next missing pair 2027-01-01. The older queue hold at 2026-12-15 remains in force; an inventory count is not permission to publish or remove that hold. No schedule or approval was changed.

### Files and evidence

Changed sources are the two queue JSON files, the authored records/image provenance under `content/blog/revisions/`, `src/content/blog/{types,queue,russian-daily,image-plan}.ts`, `src/components/pages/BlogPostContent.tsx`, the audit/render/source/browser scripts and `.github/workflows/sitewide-acceptance-qa.yml`. This report is the consolidated status; committed baseline paragraph evidence remains under `docs/issue-25-content/baseline-7461e32/`.

Reproduce source checks:

```sh
node scripts/check-editorial-revisions.mjs
node scripts/audit-editorial-independence.mjs --strict
node scripts/check-russian-blog.mjs
```

The second command deliberately exits nonzero while shared paragraphs remain. `artifacts/editorial-25/` has full EN/RU source ledgers and normalized paragraph groups. `node scripts/editorial-browser-qa.mjs` produces revised public-article screenshots/results with actual URL, language, resolution and SHA, verifies loaded hero/alt, captions, authored paragraphs, tables, attributed same-language quote routes and internal destinations. `node scripts/sitewide-board-qa.mjs` produces the broader site/SEO ledger. No screenshot folder is relabelled as an online Preview run.

### External gates, kept separate from unfinished internal work

1. Authorized GSC/Yandex query/page/index exports or working read-only sessions: actual discovered/crawled/indexed/excluded states and keyword competition cannot be inferred from a sitemap or exact-paragraph test.
2. Model-specific technical reports, installation documents and identifiable product/batch/production evidence for any stronger performance or manufacturing assertion. Existing photos do not certify a model. Do not invent absent data.
3. Russian server approval and Russian network vantage for deployment/reachability; PR #22 is untouched.
4. Approved real sales-receipt/notification and production analytics verification; existing simulations do not authorize real emails, customer records or statistics.
5. Authorized protected Preview browser access for online visual inspection if the available browser/CLI session cannot authenticate; authenticated HTTP alone is insufficient.

No main merge, Production deployment, production environment/DNS/database/account change or channel replacement was performed. The PR remains Draft. The issue must remain open: a successful technical build is not completion of the requested all-article remediation.

## Historical acceptance evidence (prior implementation only)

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
