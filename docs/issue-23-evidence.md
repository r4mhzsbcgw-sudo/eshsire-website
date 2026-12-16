# Issue #23 · Search recovery evidence ledger

Source: official account snapshot supplied in Issue #23, 2026-12-16. Not a fresh API extraction.

- GSC Sep 14–Dec 13: 7 clicks / 396 impressions / CTR 1.8% / average 29.8. English filter: 6 / 204 / 2.9% / 42.9. Aggregation differs; do not add filtered totals.
- Dec 11 sitemap-filtered coverage: 58 indexed / 426 reported, not 58 / current 469. Excluded: 317 discovered, 43 crawled, 1 duplicate without selected canonical, 7 different canonical. Eight URL inspection cases are now documented below.
- Query examples (first 10 of 53) include screed/insulation/PPC terms. One query→page mapping is verified below; the remaining mappings still require account-side export. No speculative keyword replacement or publication flood.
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

Verified query mapping (GSC Web, Sep 14–Dec 13): floor screed market → /en/blog/spc-flooring-underlayment-choices-markets, 0 clicks / 11 impressions. The current URL serves a focused article titled “SPC Underlayment With Attached IXPE: Can You Add a Second Pad?” with target keyword SPC flooring underlayment, product/spec/distributor/contact links, installation and backing checks. The query is peripheral but the substantive article is relevant; preserve it rather than noindex or erase it based on 11 impressions. Remaining query-to-page mappings and country breakdown were not verified because the browser batch timed out. Need account export, not speculative changes.

After follow-up CI and release, inspect the same eight URLs, request recrawl only after validating the live version and owner authorization, and compare actual indexing over 7/14/28 days. No Google indexing request, account goal creation, or production deployment performed by this follow-up. Full browser regression remains pending until the new commit completes CI.
