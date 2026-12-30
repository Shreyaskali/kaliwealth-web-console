# KaliWealth Web Console — End Report

*27 Dec 2026 · Build location: `web-console/` (supersedes the `web/` mockup sandbox)*

## What was built

A product-grade investor web console replacing the Expo client app's surface,
designed components-first from three references: the Behance B2B ERP dashboard
(enterprise layout), Foliyo's clickable demo console + onboarding (audited
page-by-page, see `docs/foliyo-research.md`), and the Expo app's own LLD
(tabs/tools/data shapes in `app/src/lib/*`). Full spec: `docs/tech-spec.md`.

**Design system** (`src/components/`, showcased live at `/components`):
official KaliWealth logo asset only · paper `#F6F4EE` + dotted-grid canvas ·
glassmorphic square-corner cards (translucent white, blur, hairline) ·
**no dark green** (ink primary, lime accents) · **no bold fonts** (everything
≤500 weight, verified by computed style) · **no subtitles** on console pages ·
no side-by-side panel splits (single stacked column) · permanently glass
sidebar/topbar and floating pill nav on tablet/mobile · sine-spline smooth
charts everywhere (`src/lib/smooth.ts`).

**Pages** (`/console`, `/portfolio`, `/reports`, `/tax`, `/plan`, `/journal`,
`/orders`, `/spends`, `/documents`, `/settings`, `/research`, `/messages`):
Dashboard (plan hero, investments, insights, gauges, journal) · Holdings
(search/sort, LT-ST split) · Reports & SIPs (signed PDF links) · Tax & gains
(FY exemption tracker) · Plan (anchor-scroll: snapshot waterfall, what-if
sliders with dual-curve projection, F.I.R.E, risk/allocation, goals ladder
with reorder, move-out tax plan, SIP plan) · Journal (notes/decisions) ·
Orders & triggers · Spends (leak detector, subscriptions) · Documents
(vault, nomination, mandate) · Research (collections, ranked funds) ·
Messages (AI ask + team email threads) · Settings.

**Onboarding** (`/onboarding`): Foliyo shell — age → investments → computed
preview interstitial (health gauge / F.I.R.E / archetype tabs) → WhatsApp OTP
gate → the app's real 12-question archetype quiz → financials → goals →
documents → archetype result.

**Backend** (`worker/`, Cloudflare Worker + Hono): httpOnly cookie sessions
(password + phone OTP, refresh rotation), JWT verification, service-role reads
only server-side. Endpoints: `/api/me/overview|portfolio|tax|intents`,
`/api/me/reports/:id/url` + signed `/file` streaming from R2 (5-min HMAC),
`/api/onboarding/quiz|submit|documents` (archetype computed server-side from
the ported app quiz — score weights never reach the client),
`/api/research/funds` (bse_scheme_master + fund_analysis_latest),
weekly Supabase keep-alive cron. Demo mode (`KW_DEMO=1`, local only) serves
fixtures; `/demo` route runs the auto-tour.

## Phase status

| Phase | Status |
|---|---|
| 0 Component kit + gallery | ✅ Done |
| 1 Pages vs fixtures + mockup exports (`mockups/`) | ✅ Done |
| 2 BFF + auth (cookie sessions, overview aggregation) | ✅ Done, demo-verified |
| 3 Pages vs real-shaped data (adapter + Foliyo depth panels) | ✅ Done, live tie-out pending prod secrets |
| 4 Onboarding (UI + OTP + quiz + submit persistence) | ✅ Done, demo-verified end-to-end |
| 5 Intents (orders/journal/plan-changes/spends → `client_behaviour_actions`) | ✅ Done, demo-verified creation |
| 6 Routing, demo tour, deploy prep (`_redirects`, scripts, cron) | ✅ Code done — **deploy pending your Cloudflare/Supabase secrets** |
| 7 Research + Messages | ✅ Built (demo data; prod reads scheme-master tables) |

## Verification evidence

- `npm run typecheck` (frontend + worker) — clean
- `npm run smoke` against local demo worker — **10/10 pass** (health, quiz
  no-score-leak, login cookie, overview, intent validation+creation,
  research funds, report URL, onboarding submit → archetype)
- Browser passes: login→console, every page rendered, intent creation,
  full onboarding walkthrough (12/12 questions → submit 200 → console),
  `/demo` auto-tour advancing pages, direct `/plan`/`/research`/`/messages`
  deep links, sidebar/topbar glass computed styles, no-console-error runs

## Run it

```bash
cd web-console
npm install
cp worker/.dev.vars.example worker/.dev.vars   # set KW_DEMO=1 for local demo
npm run dev:worker   # :8787
npm run dev          # :5180 — demo login: demo@kaliwealth.in / kaliwealth-demo
```

## Remaining before production (needs your credentials, ~1 hour)

1. `wrangler secret put` SUPABASE_URL / ANON_KEY / SERVICE_ROLE_KEY /
   URL_SIGNING_SECRET; add the `kaliwealth-reports` R2 binding already in
   `wrangler.toml` (bucket must exist) — deploy worker + Pages, attach
   `app.kaliwealth.in`.
2. Real-client tie-out: log in as a client, confirm Snapshot/Goals/Portfolio
   match the Expo app (same Supabase project/tables, so this is config, not code).
3. Phone-OTP provider keys (Supabase Auth SMS/WhatsApp) for production OTP.
4. Optional: sector/top-stock BFF aggregation (currently fixture panels),
   Research "Your mix" live overlap, Messages AI backend.
