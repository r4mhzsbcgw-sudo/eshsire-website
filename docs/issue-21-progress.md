# Issue #21 · Russia access resilience

Baseline: main `3b71a9aca9887427cab409471b16beb9815d74ec`. Original worktrees contain untracked QA artifacts only; left untouched. Isolated branch `codex/ru-access-resilience`.

## Stage 1: independent staging origin

Local verification: opt-in configuration assertion, ESLint, standalone production build and PGlite passed. The packaged standalone server (not `next start`) returned complete HTML for 16 locale homepages and Russian product/contact pages; 22 routes, 69 local JS/CSS/image resources passed. Synthetic staging POST returned 503. CI also passed TypeScript and real PostgreSQL 16 Docker transaction/queue/restore tests; independent image build/execution results must be read from the current PR run. These are non-Russian test environments, not Moscow availability evidence.

Opt-in standalone output leaves normal Vercel builds unchanged. The Docker image packages standalone server, public assets and Next static assets, runs without root and has an HTML-body health check. Fonts are bundled by Next at build time, not fetched by customers at runtime. Build requires registry and font-provider access; reproducible means lockfile installation, not byte-identical base images. Production operators must pin approved base/image digests before deployment.

Commands on an approved RU staging machine:

```sh
export ESHSIRE_SITE_IMAGE=eshsire-site:issue21-REVIEWED_SHA
docker compose -f deploy/ru-origin/compose.yml build
docker compose -f deploy/ru-origin/compose.yml up -d
node scripts/ru-origin-smoke.mjs http://127.0.0.1:3300
```

Run Caddy on the same host with `RU_STAGE_HOST` assigned by the infrastructure owner. Restrict staging ingress to reviewers at firewall level. The site is staging-noindex and refuses inquiries, regardless of legal flags. Never add production mail credentials. No proxy to Vercel, foreign mail or a shared database is configured.

Rollback: retain prior immutable image, set `ESHSIRE_SITE_IMAGE` back to that digest and recreate the site container. Do not delete volumes or PostgreSQL data. Keep www/apex DNS and global site untouched.

## Required external acceptance

No Russian server, approved staging hostname/TLS, customer ISP access or database credentials were supplied. Docker is not installed on this Windows host. Image execution, Russian physical-origin residency and backup recovery are therefore NOT verified locally. CI must separately execute the container, not merely compile the app.

Run `scripts/ru-network-probe.ps1` on three independent real Russian networks (including the affected Moscow ISP) and one non-Russian control. Record DNS/TCP/TLS, negotiated protocol, complete byte count and timing. A protocol-unsupported curl build is not an ISP failure. Browser HAR must exclude cookies, authorization, form bodies and query identifiers. Repeated complete downloads and actual controls/images are required; READY/200 alone is insufficient.

For Vercel support attach those redacted comparisons, times, hostnames, resolved addresses and response IDs. Request supported routing alternatives; do not blindly rotate DNS or use a foreign proxy. No GeoDNS or SEO migration is activated here.

## Lead-service next gate

Read `docs/ru-lead-data-architecture-review.md` before real data. Reuse isolated services only; keep existing website channels until independent same-origin RU intake, PostgreSQL durability, retry, backup restore and notification are accepted. Legal/residency/notice/mail/admin approvals remain required. The staging website does not route personal data into Vercel or newly activate the service.
