# Issue #25 — full-funnel acquisition audit, baseline 2026-12-16

Master tracking: https://github.com/r4mhzsbcgw-sudo/eshsire-website/issues/25.

Read-only production HTTP sample, no customer data, no form submission. 6 home pages, 36 key internal pages, 8 articles all HTTP 200 from this auditor's network. HTTP does not mean Google/Yandex indexed or Russian ISP reachable. Existing latest PR #24 head 11ad339 had successful acceptance before the additional changes below; the new commit requires its own CI and visual review.

Public sitemap 469 URLs including 319 articles. Historical GSC 58/426 indexed (Dec 11), not current 469 denominator. 7 clicks/396 impressions during prior 90-day query report. No ranking or conversion claim.

| URL | HTTP | HTML chars / 1024 (approx) | H1 | Self canonical | Blog links | Image alt missing |
|---|---:|---:|---:|---|---:|---:|
| /zh/blog | 200 | 110 | 1 | yes | 20 | 0 |
| /zh/contact | 200 | 60 | 1 | yes | 0 | 0 |
| /zh/lvt-flooring | 200 | 91 | 1 | yes | 0 | 0 |
| /zh/wall-panels | 200 | 87 | 1 | yes | 0 | 0 |
| /zh/factory | 200 | 92 | 1 | yes | 0 | 0 |
| /zh/oem-service | 200 | 61 | 1 | yes | 0 | 0 |
| /en/blog | 200 | 872 | 1 | yes | 252 | 0 |
| /en/contact | 200 | 82 | 1 | yes | 0 | 0 |
| /en/lvt-flooring | 200 | 122 | 1 | yes | 0 | 0 |
| /en/wall-panels | 200 | 120 | 1 | yes | 0 | 0 |
| /en/factory | 200 | 117 | 1 | yes | 0 | 0 |
| /en/oem-service | 200 | 84 | 1 | yes | 0 | 0 |
| /es/blog | 200 | 128 | 1 | yes | 18 | 0 |
| /es/contact | 200 | 78 | 1 | yes | 0 | 0 |
| /es/lvt-flooring | 200 | 116 | 1 | yes | 0 | 0 |
| /es/wall-panels | 200 | 106 | 1 | yes | 0 | 0 |
| /es/factory | 200 | 111 | 1 | yes | 0 | 0 |
| /es/oem-service | 200 | 80 | 1 | yes | 0 | 0 |
| /fr/blog | 200 | 86 | 1 | yes | 4 | 0 |
| /fr/contact | 200 | 79 | 1 | yes | 0 | 0 |
| /fr/lvt-flooring | 200 | 118 | 1 | yes | 0 | 0 |
| /fr/wall-panels | 200 | 108 | 1 | yes | 0 | 0 |
| /fr/factory | 200 | 112 | 1 | yes | 0 | 0 |
| /fr/oem-service | 200 | 81 | 1 | yes | 0 | 0 |
| /ar/blog | 200 | 87 | 1 | yes | 6 | 0 |
| /ar/contact | 200 | 74 | 1 | yes | 0 | 0 |
| /ar/lvt-flooring | 200 | 111 | 1 | yes | 0 | 0 |
| /ar/wall-panels | 200 | 102 | 1 | yes | 0 | 0 |
| /ar/factory | 200 | 107 | 1 | yes | 0 | 0 |
| /ar/oem-service | 200 | 75 | 1 | yes | 0 | 0 |
| /ru/blog | 200 | 127 | 1 | yes | 19 | 0 |
| /ru/contact | 200 | 77 | 1 | yes | 0 | 0 |
| /ru/lvt-flooring | 200 | 116 | 1 | yes | 0 | 0 |
| /ru/wall-panels | 200 | 107 | 1 | yes | 0 | 0 |
| /ru/factory | 200 | 110 | 1 | yes | 0 | 0 |
| /ru/oem-service | 200 | 78 | 1 | yes | 0 | 0 |

Article examples (rendered article only):

| URL | HTTP | Article visible chars (approx) | Quote paths |
|---|---:|---:|---|
| /ru/blog/wall-panel-project-documents | 200 | 6162 | /ru/contact?product=wall-panels#quote-form |
| /ru/blog/wall-panel-sample-inspection | 200 | 6024 | /ru/contact?product=wall-panels#quote-form |
| /en/blog/wall-panel-payment-terms-order-control | 200 | 2119 | /en/contact?product=wall-panels#quote-form, /en/contact |
| /en/blog/spc-flooring-vs-lvt-wholesale-programs | 200 | 1880 | /en/contact?product=spc-flooring#quote-form, /en/contact |
| /en/blog/waterproof-wall-panels-bathroom-kitchen-renovation | 200 | 2325 | /en/contact?product=wall-panels#quote-form, /en/contact |
| /ar/blog/waterproof-spc-flooring-core-and-joints | 200 | 1297 | /ar/contact?product=spc-flooring#quote-form |
| /fr/blog/4mm-vs-5mm-vs-6mm-spc-flooring | 200 | 1260 | /fr/contact?product=spc-flooring#quote-form |
| /es/blog/4mm-vs-5mm-vs-6mm-spc-flooring | 200 | 938 | /es/contact?product=spc-flooring#quote-form |

## Draft remediation in this change

- Localized, category-aware commercial paths per article and separate quote preselection for explicitly linked product families (including English SPC/LVT comparison).
- Shared primary product selection for article CTA and related suggestions; no static fallback to unpublished links. Add durable visible field labels and accessible names, without changing submission requirements or data schema.
- Align home/contact search metadata with actual SPC/LVT/wall ranges in EN/ZH/ES/FR/AR, EN blog index with actual range. RU existing metadata already reflects range. Do not overpromise FR/AR/ES blog range not yet published.
- Browser QA checks article product and quote preselection, label presence in six locales. Existing CI/visual review must pass again.

## Not yet remediated / requires additional work in master issue

Crawlable English directory archives/pagination and mobile performance measurements; full editorial review of all 319 images/content/claims/intent and native language gaps; complete GSC and Yandex current URL/query reconciliation, production traffic attribution, approved real inquiry verification, Russian network test/infra approval and production release. This audit does not declare these completed. No production configuration, DNS, ad settings, databases or live notifications changed.
