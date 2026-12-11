# Phase 1: inquiry conversion and mobile performance

## Conversion evidence (2026-12-10)

The shared quote form previously unmounted every input on validation or delivery
failure. It now keeps entries mounted, shows an inline alert, and resets only
on success. Submit is disabled until hydration; the form declares POST rather
than the browser's default GET, and no-script visitors get an email link.
This is not a new server-side HTML submission flow.

| Check | Scope and result |
| --- | --- |
| Browser retry | Local headless Chrome mounted the worktree component with mock locale, analytics and fetch. Missing contact showed validation; HTTP 503 retained the typed message and emitted no lead; confirmed retry emitted one generate_lead. |
| Inquiry API | Existing scripts/test-inquiry-email-e2e.mjs --webhook-only passed all five scenarios against the actual POST handler in a loopback HTTP adapter. Two unique fixtures reached a loopback webhook. Honeypot, invalid and duplicate requests produced no additional delivery. No Resend key or external delivery. |
| Analytics review | Generic form checks received before tracking. Russian form also requires a first, non-test receipt outside preview. Delegated mail, telephone, contact and WhatsApp clicks are intent signals, not confirmed leads. No live analytics receipt or inbox verification claimed. |
| TypeScript | npm run typecheck -- --incremental false passed. |

## Mobile baseline

Public deployment, navigation only; no forms submitted. Lighthouse 12.8.2,
mobile simulated throttling, one cold navigation per route, both HTTP 200.
These are lab observations, not field Core Web Vitals or patch measurements.

| Route | Performance | FCP | LCP | TBT | CLS | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| /en/contact | 54 | 3.8 s | 6.8 s | 520 ms | 0 | 711 KiB |
| /ru/contact | 44 | 4.8 s | 7.6 s | 660 ms | 0 | 714 KiB |

Start with delayed paint and main-thread work, not layout shift. The largest
English transfer was Google tag JS (184,793 bytes), followed by the locale
layout chunk (95,756 bytes). Size alone does not establish the cause of LCP.
Profile both on preview before changing tag timing; recheck early CTA clicks
and receipt events with a mocked collector. Compare medians over at least
three runs per route. Raw reports on the test machine:
`%TEMP%/eshsire-phase1-contact-lh.json` and `%TEMP%/eshsire-phase1-ru-contact-lh.json`.
