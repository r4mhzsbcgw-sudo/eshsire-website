# Issue 21: waiting-period operator inputs

No paid resources, DNS records, production routing or data activation are authorized by these templates.

## Approved inputs required after Yandex review

- Approved Moscow VM/project, physical storage region, public IP, a second failure domain if available.
- Non-production hostname; DNSOwl direct A/AAAA only after approval. Do not point shared www/apex anywhere new.
- Ingress 80/443, reviewer source allowlist, private service network; SSH from approved admin addresses only. DB 5432 and API 3195 must not be public.
- Immutable container digest from reviewed build; record previous digest, git SHA, config revision and smoke results. Node/Caddy/PostgreSQL image digests must be resolved and pinned by the operator before real deployment.
- TLS issuer and renewal owner, RU-local encrypted backup location and restore drill, alerts and on-call owner.
- No credentials in chat or Git. Legal approval must identify retention, notice version, data location and notification recipients separately from cloud account verification.

## Commands and rollback

Site-only staging: set ESHSIRE_SITE_IMAGE to approved digest and deploy compose.yml. Caddyfile binds RU_STAGE_HOST. Run ru-origin-smoke.mjs and ru-origin-browser.mjs against the actual TLS URL with a trusted issuer. The fixture CA is for isolated CI only, never public TLS.

Synthetic lead QA: docker compose -p ru-synthetic -f services/ru-leads/compose.synthetic.yml up -d --build --wait; node scripts/ru-intake-container-qa.mjs. This profile contains fake QA credentials, no SMTP, no analytics and no persistent production volume. Do not repurpose it as production.

Rollback site by replacing ESHSIRE_SITE_IMAGE with the recorded prior digest, then docker compose up -d --no-build --wait. Preserve database and cache volumes. Closing an unproven intake is safer than forwarding personal data through foreign services. Never change global channels as rollback.

## Public fallback gate

The standalone staging remains noindex and refuses API submissions. Static /ru-access-help.html offers an existing sales contact without a form, analytics or automatic personal-data forwarding; it is not an independently available Russian service, and must first be saved or served from an accessible host.

Do not publicize RU host until three real Russian ISP networks and a non-Russian control load complete HTML, CSS, JS, images, product/blog/catalogue/contact navigation without VPN, and a lawful working contact route is verified. Repeat at multiple times and retain redacted timing/HAR. Automated datacenter probes cannot replace physical network acceptance.

Canonical/hreflang/sitemap remain unchanged. Choose regional same-host routing or an explicit RU canonical migration only after access evidence and owner approval; no automatic geo redirects. GSC/Webmaster account statistics and Metrica privacy settings require authorized owner access.
