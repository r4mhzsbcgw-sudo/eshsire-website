# Paid acquisition acceptance — 2026-12-21

**Hold both sites for paid conversion campaigns.** This is a targeted launch check; no campaign, budget, conversion configuration, global deployment, PR #26, blog or imagery was changed. All browser POSTs and external tag requests were intercepted. Tests are not evidence of real provider receipt.

## Deployment and inquiry evidence

- Global production Vercel `dpl_E92xgpQhZhSS9Qd37vSw3nf8xmjR` READY, main `3b71a9aca9887427cab409471b16beb9815d74ec`. Production has Resend API key/from/to settings (names/scope only, no values retrieved). No `INQUIRY_WEBHOOK_URL` appeared in the listed project settings. The last 30-minute grouped `admin email sent` query returned no matching records; Vercel Hobby retention does not cover the older reported test. An older successful receipt confirmed by the owner is historical, not proof of current delivery. API accepts an acknowledged delivery through email or a configured webhook; email provider acceptance is not inbox acceptance.
- Russia `eshsire-ru-locked-site-1` healthy on immutable `sha256:855852e245fe46fd89b4232a6c54f187546deaa4ce69eac85298cebec75a15ff` (2026-12-18 locked release), not an unexpected outage. Public `/api/inquiries` returns 503; the local separate intake `/ready` also returns 503, mode `synthetic`, with two synthetic pending outbox rows. No approved-runtime environment file exists. Do not connect the public website to that synthetic service or enable real data without the approved notice/storage/retention/access/backup/recipient/SMTP arrangements. Do not use a foreign proxy for Russian collection.
- Global delivery deduplication is a 10-minute warm-instance cache, not durable across instances/restarts. A paid-lead guarantee requires an approved durable idempotency/receipt store and an end-to-end inbox/provider acceptance run. The independent RU service already has transactionally unique receipt and outbox rows but remains closed for real data.

## Mobile paths and measurement

390px viewport, real public destinations, no external request delivery. SPC/LVT/wall/OEM returned 200 and links reached contact in both sites, with no horizontal overflow. On both, SPC/wall/OEM linked to a generic form without preselect; LVT correctly carried its product. Global form opened; RU displayed the locked no-data notice for all four. Candidate changes repair the three links and all seven recognized quote types without layout changes. Local mobile QA confirmed all four products preselected.

| Simulated global outcome | Public current `generate_lead` | Local candidate `generate_lead` |
| --- | ---: | ---: |
| First accepted delivery | 1 | 1 |
| Failure | 0 | 0 |
| Duplicate receipt | 0 | 0 |
| Explicit `[TEST]` delivery | 1 (defect) | 0 |

Candidate response now explicitly marks conversion eligibility, excluding `[TEST]` and reserved email domains. The client requires server approval and first receipt. Candidate RU intake additionally requires separate optional analytics consent (stored with the local accepted record), excludes marked/reserved-address test leads, and creates two unique provider event intents only for an eligible first receipt. PGlite test checks real-mode simulation, same-key replay, no consent, marked test and reserved test domain; all passed. No provider intent consumer or production events are claimed working.

Global `/ru/spc-flooring` consent probe: before consent zero tag attempts; after consent intercepted `gtag/js?id=G-4QKRM3S57M`, Metrica script and queue `init`/`hit`/`product_page_view` for `115121014`. On `ru.eshsire.com`, before/after toggle zero requests/initializations. Accounts for GA4, Google Ads, and Metrica not connected; read-only connector account limit reached on existing free plan, so no paid upgrade and no changes. Verify actual account access/goals and link the GA4 property to Google Ads, import only the validated lead event, set count One for lead bidding (not a substitute for durable deduplication). Avoid double primary goals from native and imported tracking. Google currently pauses ad serving to users in Russia; use Google Ads for eligible non-Russian markets and evaluate Yandex for Russia only after the RU site is ready. Sources: [Google conversion import](https://support.google.com/google-ads/answer/2375435), [counting options](https://support.google.com/google-ads/answer/3438531), [Russia policy notice](https://support.google.com/merchants/answer/12153802), [Metrica reachGoal](https://yandex.com/support/metrica/en/objects/reachgoal.html).

## Sync, SEO and alerts

- 15-minute approved-release source guard passed on the server: 49 Russian canonical URLs and 24 published blogs match global sitemap and dates, same deployed main. Daily rendered parity and backups/health timers active; no failed units. The future automatic release credential files are absent: automatic future build/promote/rollback remains gated, never promote an unverified PR. Keep overlay pinned to the active global source; regenerate and validate it after an approved global code change.
- Generated exact 49-URL old/new canonical migration map, including 24 published blog URLs, in `artifacts/ru-seo-migration-plan.json`. Preparing only: official RU noindex retained, formal sitemap 404, global canonical preserved, test origin disallows crawling. Do not open two duplicate search properties; require owner approval of coordinated global-RU-only redirection/canonical/hreflang migration, then validate actual Google/Yandex properties and submit the one canonical sitemap. Organic migration is separate from paid destination readiness.
- Added local systemd `OnFailure` handler to monitor/source/parity/backup; self-test recorded root-only alert file mode 600 and synthetic journal notification, no failed units. This detects service failures, not remote host-down or inbox delivery. No external notification recipient configured; approve an existing channel/recipient for paging without extra paid service.

## Authorizations needed

1. Approve Russia data processing and notice, retention, backup and access policy, permitted notification scope + existing company SMTP/channel. Then deploy isolated real data stack and run a marked one-time inbox/analytics verification with owner confirmation; do not reuse synthetic data. Global durable receipt storage also needs an approved destination/provider and scope.
2. Approve release of reviewed global candidate fixes (not PR #26), and allow a controlled isolated end-to-end receipt check. No test events to production conversions.
3. Provide read-only GA4/Google Ads/Metrica access via existing free dashboards/account export or permitted connector; no extra cost. Verify goals and approve actual link/import only after event checks. Do not enable paid campaigns.
4. Provision read-only Vercel release lookup credentials outside Git/chat for Moscow automatic future version sync, approve existing alert recipient, and separately approve Russian URL migration if organic indexing is desired.
