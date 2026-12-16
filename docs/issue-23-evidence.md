# Issue #23 · Search recovery evidence ledger

Source: official account snapshot supplied in Issue #23, 2026-12-16. Not a fresh API extraction.

- GSC Sep 14–Dec 13: 7 clicks / 396 impressions / CTR 1.8% / average 29.8. English filter: 6 / 204 / 2.9% / 42.9. Aggregation differs; do not add filtered totals.
- Dec 11 sitemap-filtered coverage: 58 indexed / 426 reported, not 58 / current 469. Excluded: 317 discovered, 43 crawled, 1 duplicate without selected canonical, 7 different canonical. Eight URL inspection cases are now documented below.
- Query examples (first 10 of 53) include screed/insulation/PPC terms. Six query→page mappings are verified below; remaining mappings still require account-side export. No speculative keyword replacement or publication flood.
- Yandex temporarily stale: five removed URLs are ES projects and ZH about/certifications/wall-panels, not Russian. Query report showing 1 impression / 2 clicks is internally inconsistent; no performance conclusion. Submitted sitemap is not resubmitted.
- Metrica 115121014 has zero configured goals. Code had six identifiers but normal retained website submissions only called GA4, leaving Metrica lead_submit_success disconnected. This PR wires the accepted-first-receipt path, retains approval plus visitor consent, suppresses marked tests, duplicates and failures. Account goals are not created without verification and owner approval.

## Priority / locale matrix

All six indexable languages en/ru/es/fr/ar/zh: product → specifications → OEM/distributor procurement → samples/quote. Blog directory now has direct server-rendered commercial navigation, including LVT/LVP, not a date-only card list. Existing URLs, hold, all 16 language visibility rules and lastmod stay unchanged.

Priority crawled examples to recheck after release: /ru/spc-flooring/specs, /ru/blog/spc-5mm-price-comparison, /ru/blog/spc-before-shipment-qc, /en/spc-flooring/specs, /es/blog/factory-pricing-vs-trading-company-pricing-what-importers-need-to-know, /es/wall-panels, /en/about, /zh/spc-flooring, /ru/spc-flooring.

The two ES /projects URLs already redirect into noindex workflow pages rather than claiming completed customer projects. Do not reverse correct redirects just to chase historical exclusions. The three ZH commercial pages require live content review and index recrawl, not artificial new URLs.

## Owner-approved Metrica setup, after isolated event QA

JavaScript goals: lead_submit_success (accepted first receipt only), whatsapp_click, email_click, phone_click, catalog_download (actual marked download only), product_page_view. GA4 generate_lead is distinct from contact_click/email_click/whatsapp_click. No name, contact, message, submission ID, query string or click destination is added to goal payloads.

Real mail delivery/recoverable storage remains the existing service contract; a mocked receipt verifies browser logic only, not production durability. No real leads or account conversions should be created by tests.

After approved release compare the same URL cohort at 7/14/28 days. Owner must approve recurring reporting before scheduling. Metrics: indexed commercial pages by language, relevant query impressions and clicks, first accepted inquiry conversions. No indexing guarantee.

PR #22, DNS, server migration, existing global receiver and advertising settings are outside this branch.

## Dec 16 follow-through: direct GSC URL Inspection and live HTTP evidence

Source: [Issue #23 account inspection](https://github.com/r4mhzsbcgw-sudo/eshsire-website/issues/23#issuecomment-7771020691), [current HTTP cross-check](https://github.com/r4mhzsbcgw-sudo/eshsire-website/issues/23#issuecomment-7771046966). Domain property eshsire.com, sitemap-filtered report last updated Dec 11. Each of the seven different-canonical cases declares itself, but Google's last crawl selected another locale. None of the eight was indexed in the inspected data. Do not interpret cached crawl dates as live code defects.

| Path | Google-selected path | Last crawl | Production HTTP | Current visible main text chars* |
|---|---|---|---|---|
| /ar/accessories | /fr/accessories | 2026-12-05 | 200 | 1139 |
| /fr/mixed-container-spc-flooring-wall-panels | /en/mixed-container-spc-flooring-wall-panels | 2026-11-09 | 200 | 1522 |
| /es/mixed-container-spc-flooring-wall-panels | /en/mixed-container-spc-flooring-wall-panels | 2026-11-02 | 200 | 1874 |
| /ar/mixed-container-spc-flooring-wall-panels | /en/mixed-container-spc-flooring-wall-panels | 2026-11-02 | 200 | 1067 |
| /ru/mixed-container-spc-flooring-wall-panels | /en/mixed-container-spc-flooring-wall-panels | 2026-11-02 | 200 | 696 |
| /ru/applications/easy-maintenance-public-spaces | /en/applications/easy-maintenance-public-spaces | 2026-10-24 | 200 | 792 |
| /ar/applications/residential-renovation-supply | /en/applications/residential-renovation-supply | 2026-07-25 | 200 | 1059 |
| /zh/wall-panels | N/A; no declared canonical at crawl | 2026-07-28 | 200 | 1122 |

*Approximate count from stripped main HTML, not a quality score or ranking signal. All eight production responses and the prior PR #24 preview returned HTTP 200 with correct self-canonical and seven alternates (six locales + x-default). Production checks of the four unique selected target pages confirmed that their alternates point back to the affected paths. Chinese wall-panel page already has a self-canonical; no URL or canonical rewrite is justified. The historical /zh/projects/villa-wpc-wall-panel additional example was outside the sitemap-filtered cohort.

Content review: the two RU pages have only about 696 and 792 visible main text characters, versus 1501 and 1939 on their English counterparts. FR/AR mixed-container and AR residential pages use short, generic shared procurement steps, and AR accessories retained English breadcrumb/related labels. The identified limited specificity is a plausible improvement opportunity, not proof of Google's selection mechanism. This follow-up adds localized procurement checklists, quote requirements, packing/weight and product selection details, relevant links, AR breadcrumb/related labels and LVT navigation. Spanish mixed page gains concrete quote and packing checks. Existing noindex/hold rules, claims policy, canonical URLs, inquiry form and receiver remain unchanged.

Verified query mapping (GSC Web, Sep 14–Dec 13): /en/blog/spc-flooring-underlayment-choices-markets was returned for floor screed market (0/11), flooring framework (0/6), ppc for flooring companies (0/6), concrete floating floors system market (0/2). /en was returned for china customized vacuum insulation board solution provider (0/2) and china iso panels insulation oem (0/2). Clicks/impressions per query–page, not additive site totals. The underlayment article itself addresses SPC/IXPE compatibility; retain the URL, publication schedule, images and technical guidance, and clarify wholesale buyer context in the first paragraph and meta description. Do not delete or noindex based on this small sample. Remaining query-to-page mappings and country breakdown still require account export; no speculative keyword changes.

After follow-up CI and release, inspect the same eight URLs, request recrawl only after validating the live version and owner authorization, and compare actual indexing over 7/14/28 days. No Google indexing request, account goal creation, or production deployment performed by this follow-up. Full browser regression remains pending until the latest commit completes CI.

### First follow-up preview check

Prior follow-up commit 6cbcf39f9689c80e37a769a33c9c15d1afd18b07: preview READY; 15 HTTP pages tested successfully (eight GSC examples, six blog directories and RU contact), all self-canonical and seven alternates. New localized copy rendered; RU mixed and public-spaces main text increased from 696/792 to 1413/1574 chars. Six blog navigations link to seven localized purchasing routes including LVT/LVP and quote anchor. RU contact includes the actual quote-form ID. Preview response X-Robots-Tag: noindex, nofollow (ES blog checked). Spanish blog H1 still displayed inherited English; corrected its dictionary heading/title/description in the following commit. The latest changes require a fresh CI run.
