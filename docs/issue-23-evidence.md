# Issue #23 · Search recovery evidence ledger

Source: official account snapshot supplied in Issue #23, 2026-12-16. Not a fresh API extraction.

- GSC Sep 14–Dec 13: 7 clicks / 396 impressions / CTR 1.8% / average 29.8. English filter: 6 / 204 / 2.9% / 42.9. Aggregation differs; do not add filtered totals.
- Dec 11 sitemap-filtered coverage: 58 indexed / 426 reported, not 58 / current 469. Excluded: 317 discovered, 43 crawled, 1 duplicate without selected canonical, 7 different canonical. Need the eight exact canonical-case URLs and Google-selected targets before changing redirects or canonical.
- Query examples (first 10 of 53) include screed/insulation/PPC terms. Need query→page export, country and date before attributing these to a specific article. No speculative keyword replacement or publication flood.
- Yandex temporarily stale: five removed URLs are ES projects and ZH about/certifications/wall-panels, not Russian. Query report showing 1 impression / 2 clicks is internally inconsistent; no performance conclusion. Submitted sitemap is not resubmitted.
- Metrica 115121014 has zero configured goals. Code had six identifiers but normal retained website submissions only called GA4, leaving Metrica lead_submit_success disconnected. This PR wires the accepted-first-receipt path, retains approval plus visitor consent, suppresses marked tests, duplicates and failures. Account goals are not created without verification and owner approval.

## Priority / locale matrix

All six indexable languages en/ru/es/fr/ar/zh: product → specifications → OEM/distributor procurement → samples/quote. Blog directory now has direct server-rendered commercial navigation, not a date-only card list. Existing URLs, hold, all 16 language visibility rules and lastmod stay unchanged.

Priority crawled examples to recheck after release: /ru/spc-flooring/specs, /ru/blog/spc-5mm-price-comparison, /ru/blog/spc-before-shipment-qc, /en/spc-flooring/specs, /es/blog/factory-pricing-vs-trading-company-pricing-what-importers-need-to-know, /es/wall-panels, /en/about, /zh/spc-flooring, /ru/spc-flooring.

The two ES /projects URLs already redirect into noindex workflow pages rather than claiming completed customer projects. Do not reverse correct redirects just to chase historical exclusions. The three ZH commercial pages require live content review and index recrawl, not artificial new URLs.

## Owner-approved Metrica setup, after isolated event QA

JavaScript goals: lead_submit_success (accepted first receipt only), whatsapp_click, email_click, phone_click, catalog_download (actual marked download only), product_page_view. GA4 generate_lead is distinct from contact_click/email_click/whatsapp_click. No name, contact, message, submission ID, query string or click destination is added to goal payloads.

Real mail delivery/recoverable storage remains the existing service contract; a mocked receipt verifies browser logic only, not production durability. No real leads or account conversions should be created by tests.

After approved release compare the same URL cohort at 7/14/28 days. Owner must approve recurring reporting before scheduling. Metrics: indexed commercial pages by language, relevant query impressions and clicks, first accepted inquiry conversions. No indexing guarantee.

PR #22, DNS, server migration, existing global receiver and advertising settings are outside this branch.
