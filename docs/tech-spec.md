# KaliWealth Web Console — Implementation Tech Spec

*Design basis: Foliyo.ai demo console + onboarding (see `foliyo-research.md`),
Behance B2B ERP dashboard pattern, and the Expo client app LLD
(`app/src/app/(tabs)/*`, `app/src/lib/*`). Status: for approval before build.*

---

## 1. Purpose, scope, locked decisions

**Purpose.** A product-grade investor web console that substitutes the Expo
client app at near-zero running cost, with page-for-page functional parity
(and then some) vs the app — built components-first, flows second, backend last.

**Locked decisions (non-negotiable)**

1. **Official logo only** (`public/assets/logo-on-light|dark.png`, `mark.png`
   from kaliwealth.in). Never redrawn, never recoloured.
2. **No dark green.** Primary action = website ink `#171A17`; accents =
   lime `#CDE0A1` / logo lime `#C8EC4A`; soft tints for status only.
3. **No subtitles.** No sub-lines under page titles, panel titles, sidebar
   brand, or login heading. One exception: onboarding questions keep a
   single-line *why-we-ask* (Foliyo pattern) — those are guidance, not subtitles.
4. **Website palette + dotted grid canvas** (`#F6F4EE` paper, sage, ink, red dot).
5. **Components first:** nothing enters a page unless it exists in
   `src/components/` with all states. Pages compose; they never fork styles.
6. **Honest previews:** Foliyo's onboarding preview uses invented figures.
   Ours computes from the visitor's actual answers (archetype quiz, FIRE
   corpus, allocation) using the app's existing engines.
7. **Zero-cost deploy:** Cloudflare Pages + Workers (free tiers) + Supabase
   free. No paid services in v1.

**Non-goals (v1):** marketing site, fund research/screener (phase 2),
payments/checkout, adviser console (existing `n8n/console-app` stays separate),
native app parity features with no web analogue (biometrics, widgets).

## 2. Reference synthesis

### 2.1 App LLD → Web IA mapping

| Expo app (source of truth) | Web page | Notes |
|---|---|---|
| `(tabs)/index` Home — portfolio hero, market signal, setup spine, Quick Insights, My Journal, Analyse Your Wealth | **Dashboard** | Hero value → plan hero card; insights/journal as panels |
| `(tabs)/plan` SnapshotView + GoalsView (segmented) | **Plan** (one long page, anchor sub-nav) | Foliyo-style scroll page; Snapshot \| Goals become sections, not tabs |
| `(tabs)/portfolio` HoldingsView + ReportsView (segmented) | **Portfolio** (asset tabs) + **Reports & SIPs** | SIP book lives in Reports, as in app |
| `tools/tax`, `client_capital_gains` | **Tax & gains** (Portfolio tab + sidebar) | FIFO lots, ₹1.25L exemption tracker |
| `journal`, `decision-editor` | **Journal** (Notes \| Decisions tabs) | |
| `authorise`, `tools/orders`, `tools/gtt-new`, `drift`, `foundry` | **Orders & triggers** + **Plan changes** | Adviser-reviewed intents; BSE via existing worker |
| `tools/spend-leak`, `spend-detail`, `subscriptions`, `bank-statement` | **Spends** (Leak detector \| Subscriptions) | On-device detection note preserved |
| `tools/retirement` (planner) | Plan → F.I.R.E section + "Try what-if" | Reuse `financialPlan.ts` logic ported |
| `analysis/{discipline,wellbeing,performance,allocation}` | Dashboard gauges panel + Portfolio allocation | Gauges component exists |
| `(tabs)/me` — Document vault, Nomination & bank mandate, settings | **Documents** + **Settings** | Vault = passphrase-gated (Foliyo pattern) |
| `onboarding-quiz` (`lib/quiz.ts` QUESTIONS → 6 archetypes), `onboarding-financials`, `onboarding-goals`, `onboarding-bank-statement`, `kyc` | **Onboarding flow** | Rebuilt Foliyo-style, same instruments |
| `ask`, `market-signal`, `referral`, `contact` | Messages (phase 2), Dashboard insight strip | |

### 2.2 Foliyo patterns adopted

- Sidebar with grouped nav + indented sub-items that **scroll to anchors**
  on one long Plan page; bottom advisory-support card; user row.
- Plan hero card with 3 stat tiles (corpus needed / retirement year / FIRE year).
- Investments card: oversized tabular value, delta chip, segmented allocation bar.
- Growth chart: face-value line + dashed invested baseline, period segmented
  control, "Joined Foliyo" vertical marker, end-dot.
- Plan changes: sell/buy rows with tax chips, "Why sell/buy it" expanders,
  relative-size bars, Mark done.
- Family readiness checks with hatched "not counted" cover bars.
- Vault passphrase gate; Messages = AI ask card + advisory-desk email threads.
- Onboarding: rail + % progress, auto-advance radio cards, mid-funnel
  OTP gate, computed preview interstitial with segment-bar tabs
  (Portfolio health gauge / F.I.R.E / Rebalance), count-up animation.

### 2.3 Behance ERP pattern adopted

Light sidebar, ⌘K search topbar, KPI cards (pastel icon tile + delta),
chart panels with period chips, dense tables with shaded headers and soft
status pills, 8px controls, hairline dividers, tabular numerals.

## 3. Architecture

```
Browser (SPA, Cloudflare Pages)
   │  session cookie (__Host-kw_session, httpOnly) set by BFF login
   ▼
Cloudflare Worker BFF  (Hono)  ──service-role key (secret)──▶ Supabase Postgres/Auth
   │  verifies Supabase JWT · resolves snapshot_client · aggregates payloads
   ├─▶ report-access worker (signed R2 report URLs)
   └─▶ app-register worker (BSE: auth/2FA, orders, mandates)  [phase 2]
```

| Layer | Choice | Free-tier notes |
|---|---|---|
| Frontend | Vite + React + TS (existing `web/`) | Static build, Pages unlimited bandwidth |
| API/BFF | Cloudflare Worker + Hono (`web/worker/`) | 100k req/day free |
| DB/Auth/Storage | Supabase (existing project) | Free: 500 MB DB, 1 GB storage, 50k MAU; weekly keep-alive cron vs pause |
| Files | Cloudflare R2 `kaliwealth-reports` (existing) | 10 GB free |
| Email/SMS OTP | Supabase Auth + MSG91/Twilio WhatsApp (existing decision-reminders infra) | Dev: any-number demo code `123456` gated off in prod |

**Repo layout:** `web/src/{components,gallery,flows,lib}` +
`web/worker/src/*` + `web/docs/*`. Shared types mirror
`app/src/lib/types.ts` exactly (Snapshot.section_1/2/4/5, Goal, Holding,
MonthlyReport, ReportFile, SipBook, CapitalGainLot, …).

## 4. Design system spec

### 4.1 Tokens (`src/tokens.css`)

Paper `#F6F4EE` · paper-2 `#EFEBE0` · card `#FFF` · ink `#171A17` ·
ink-2 `#34372F` · muted `#62665C` · faint `#9A9D92` · line
`rgba(23,26,23,.09)` · lime `#CDE0A1` · logo-lime `#C8EC4A` ·
lime-soft `#EDF3DC` · red `#BE3A2E` (+tints) · amber/slate soft tints
(status only). Radius: 6/8/12/16. Shadows: card `0 1px 2px rgba(23,26,23,.04)`,
pop for menus/tooltips. Dotted canvas: `radial-gradient(rgba(23,26,23,.07) 1px,
transparent 1px)` 20px grid.

### 4.2 Typography

Inter (400/450/500/550/600/700) + Fragment Mono (labels, figures).
Scale: page title 20/600 −0.02em · panel title 13.5/600 · body 13.5/1.55 ·
small 12.5 muted · micro-label 12/550 · mono eyebrow 10px +0.14em uppercase ·
KPI value 19/600 tabular · hero number 34–44/600. **No subtitles** anywhere
except onboarding question guidance lines.

### 4.3 Component inventory (exists in `src/components/`)

Logo/Mark · Button (primary ink / secondary / ghost / lime; sm/md/lg;
icon; loading spinner; disabled) · IconButton · Field/Input/SearchInput/
TopSearch/Select/Textarea (38px, focus ring lime-soft) · Badge (7 tones) ·
StatusBadge (semantic mapping) · Avatar · Card (+dark/soft) · PanelHead
(period chip / ViewAll) · PageHeader · Breadcrumb · StatCard (5 tints,
delta line) · Segmented · Tabs (counts) · Switch · Checkbox · Progress ·
DropdownMenu (•••) · BarsChart (tooltip marker, hover) · LineChart
(annotations) · DonutChart (mono legend) · Gauge · Table + KvRows ·
SidebarShell (groups, badges, help card, user footer) · Topbar (crumb,
⌘K search, value chip, bell, avatar) · EmptyState · InfoBanner ·
Skeleton · Spinner · ErrorState.

**To add during page builds (same rules):** Slider (what-if), Accordion
(FAQ/why-sell), Toast, Modal (confirm), Drawer (holding detail),
Pagination, FileDrop (KYC upload), OtpInput (6-box), StepRail (onboarding
variant of sidebar), CountUp wrapper, ChartTooltip shared shell.

### 4.4 Motion

Count-up numerals (800ms ease-out) · chart draw-in (bars scaleY, lines
stroke-dash) · segment-bar fills synced to dwell on preview tabs ·
page fade/slide 8px · hover lifts only on clickable rows (bg tint, no
shadow jumps) · `prefers-reduced-motion` disables all of the above.

## 5. Routing & shell

- **Now:** hash views (`#/components`, `#/login`, `#/console`) in the dev harness.
- **Production:** real paths via Pages SPA fallback:
  `/login`, `/onboarding`, `/` (dashboard), `/portfolio`, `/portfolio/tax`,
  `/portfolio/changes`, `/plan` (+ `#risk`/`#fire`/`#goals` anchors),
  `/journal`, `/orders`, `/spends`, `/documents`, `/settings`.
- Shell: 228px light sidebar (groups: Overview · Portfolio · Plan ·
  Behaviour · General), sticky topbar (breadcrumb, ⌘K page search with
  jump-to-page, value chip, bell with dot, avatar). Mobile <900px:
  sidebar collapses to horizontal chip row (already implemented pattern).
- **Auto-tour (demo only):** on `/demo` route, cycle pages every ~6s with
  the dark pill "Auto tour · tap to explore"; any pointer interaction
  stops it. Reuses Foliyo's exact mechanic for sales demos.

## 6. Page specs

Conventions: PageHeader (title + actions only) · panels with PanelHead ·
every data block has loading Skeleton / EmptyState / ErrorState variants.

### 6.1 Login (`/login`)
Layout: split screen — left lime-gradient brand panel (real logo, headline
"Your money, goals and plan — in one calm place.", feature chips), right
form card. Foliyo differences adopted: **phone OTP primary** (fused
country select +91 default, formatted input), consent checkbox, disabled
submit until valid; email+password as secondary tab for legacy accounts.
On success → set `__Host` cookie via BFF, route `/`. Legacy PAN-password
accounts get forced change-password screen (ADR 0001) before console.

### 6.2 Onboarding (`/onboarding`) — Foliyo shell, our instruments
Shell: left rail (About you → Investing style → Portfolio health), thin
progress bar + "% done", trust card pinned bottom-left, circled back button.
Steps (auto-advance radio cards, 15% increments like Foliyo DIY_PCT):
1. Age band (reuse bands; maps to representative ages 27/35/45/55)
2. Current investments band (₹ bands as in app financials)
3. **Preview interstitial** — segment-bar tabs (Portfolio health /
   F.I.R.E / Your archetype), computed from answers 1–2: health score
   from band heuristics, FIRE year from age+band via `financialPlan`
   engine, archetype teaser. Shimmer placeholder 1s, count-ups ~3s.
4. Login gate: name + WhatsApp number + consent (as §6.1), OTP verify.
5. Archetype quiz — **reuse `app/src/lib/quiz.ts` QUESTIONS verbatim**
   (one question per screen, auto-advance, "Question n of 9" micro-label).
6. Financials (income/expenses/EMI/liabilities/insurance) — numeric cards.
7. Goals (type/title/target/year from `onboarding-goals`).
8. Bank-statement link prompt (skip-able, sets `bank_statement_linked`).
9. KYC documents upload (PAN/Aadhaar/bank proof → vault, status flow).
10. Result: archetype hero (Snapshot section_1 shape) → enters console
    at Dashboard with setup checklist card (mirrors app spine).
State: resumable (`localStorage` draft + server draft on login), back
navigation reopens answered steps pre-selected.

### 6.3 Dashboard (`/`)
Hero plan card (corpus needed / retirement year / FIRE year tiles +
"See details") · investments card (value, delta chip, invested/holdings/
updated meta, segmented allocation bar) · Ask-adviser card (textarea +
Send → Messages) · "From your plan" 3 insight cards (plan outcome range,
Direct-switch saving, next SIPs) · goals % row · Analyse panel (3 gauges
+ Quick Insight line) · Journal preview (2 latest notes) · Setup checklist
card shown only until onboarding spine complete. Data: overview payload.

### 6.4 Portfolio (`/portfolio`, tabs Mutual funds/Stocks/Others/Tax & gains)
Hero value card per asset tab (value, gain chip, invested/count meta,
allocation segment bar) · growth chart card (scope chip, period segmented
1M/3M/YTD/1Y/All recomputing series, invested baseline dashed, end-dot,
"Joined" marker) · funds list (search, Value/Returns/A–Z sort, Regular
badge, gain+XIRR per fund, "+ Add manual…" row) · allocation panel
(by category, by market-cap, sector ranked rows, top stocks, fund houses,
debt quality, expense-ratio cost card with Regular-commission callout).
Stocks/Others tabs reuse shell with equity/FD rows. Data: latest
`client_monthly_reports.holdings` + history for chart.

### 6.5 Plan changes (`/portfolio/changes`)
Summary segment bars (SIPs monthly, moving-out total, tax estimate) ·
"What to sell" rows (AMFI logo, Regular chip, tax chip, Why-sell expander,
relative-size bar, Mark done) · "What to invest" mirror rows grouped
Short-term / Long-term / SIPs. State persisted server-side
(`client_behaviour_actions`).

### 6.6 Tax & gains (`/portfolio/tax`)
Exemption hero (remaining ₹1.25L equity LTCG headroom for FY) · FY KPI row
(LTCG/STCG taxable, lots count, exemption used) · lots table (scheme, FY,
dates, term badge, sell value, taxable gain) · harvest hint banner when a
lot crosses 365d within 90 days. Data: `client_capital_gains` grouped by FY;
FIFO classification already applied upstream (never recompute in UI).

### 6.7 Plan (`/plan`, anchors: #takes-you #fire #risk #allocation #goals #move-out #investment)
One long scroll page (Foliyo pattern), sticky text-tab row:
hero (corpus/retirement/FIRE tiles, "Made by your adviser · date ⓘ",
Edit details) → Where it takes you (dual-curve range chart + Try what-if
sliders: SIP/return/years recompute client-side) → F.I.R.E (year, corpus
needed, achieved-today %, corpus-vs-required chart) → Risk profile
(family profile name + ideal allocation bar, ideal-vs-current) → Allocation
→ Goals (funded/on-track rows) → Move out (Regular→Direct with tax est.) →
Investment plan (short/long/SIP fund rows with ⓘ). **Snapshot section**
(archetype dark card, cash-flow waterfall, financials, observations,
recommendations) sits above as "Your snapshot" panel group — the app's
Snapshot|Goals segmented maps to anchor order, not tabs.

### 6.8 Family readiness (Plan anchor `#readiness` + sidebar)
Four checks (Emergency fund · Health cover · Term life · Vault):
check icon, title, status chip, evidence line, cover bars with
**hatched employer-cover segment labelled not counted**. Insurance stays
reminder-only (v1 rule): no comparison/advice/sales language.

### 6.9 Journal (`/journal`)
Tabs Notes|Decisions (counts). Note cards grid; decision rows with
adviser-reviewed status; New note composer (modal); entries persist via
behaviour-actions/journal tables (phase 2 wiring).

### 6.10 Orders & triggers (`/orders`)
Info banner (adviser review + BSE auth) · KPI row (this month, completed,
awaiting you, active triggers) · orders table (ID mono, scheme, type,
amount, date, status, ••• menu: View/Repeat/Download) · trigger cards
(dip-buy, rebalance) with status chips. Actions create intents server-side;
execution only via existing BSE worker after adviser approval.

### 6.11 Spends (`/spends`)
Segmented Leak detector | Subscriptions. Leak: KPI row, category table
with status, privacy banner (on-device detection). Subscriptions: table
with Review actions routed to adviser intent (no payment rails in v1).

### 6.12 Documents (`/documents`)
Vault pattern: locked state (passphrase unlock card, eye toggle, forgot
link) → unlocked grid of documents (name, file, uploaded, status chip,
View). Nomination card + Bank mandate/UCC card (KvRows). Upload via
FileDrop → R2 through BFF (never direct from browser to storage with keys).

### 6.13 Research (`/research`, phase 2)
Collections row (pastel cards), browse chips, category tabs, sort select,
period selects, fund rows (logo, TER/AUM, CAGR, rank chips, flags,
Quick take expander, View details). Data: scheme master (existing console
tables); no trading actions here in v1.

### 6.14 Messages (`/messages`, phase 2)
Two cards: AI ask (WhatsApp-bound, Copy question fallback) and Advisory
Desk email (topic + body, accordion), threaded history below with
attachment chips and reply box. Advisory answers remain human-sent;
AI answers labelled as such.

### 6.15 Settings (`/settings`)
Profile form · Preferences toggles (push, WhatsApp, spend tracking,
household sharing — each wired to existing settings flags) · Security
(change password) · Danger zone (account deletion request → adviser
confirm flow, never instant).

## 7. Backend spec (BFF worker)

All endpoints require the session cookie; BFF verifies Supabase JWT,
resolves `snapshot_clients` by `supabase_auth_id`, and reads with the
service-role key. Errors: `{ error: string }` + proper status codes;
401 clears session. No PII beyond the caller's own rows, ever.

| Endpoint | Returns | Source |
|---|---|---|
| `POST /api/auth/otp/start` · `/verify` | session cookie | Supabase Auth (phone) |
| `POST /api/auth/password` (legacy) · `POST /api/auth/change-password` | ok | Supabase Auth |
| `GET /api/me/overview` | client, snapshot, goals, latestReport, reports, reportFiles, documents, sipBook, capitalGains, windfalls | §6 tables in parallel |
| `GET /api/me/portfolio` | holdings + history + allocation aggregates (computed in BFF) | `client_monthly_reports` |
| `GET /api/me/tax?fy=` | lots + exemption summary (computed in BFF) | `client_capital_gains` |
| `GET /api/me/reports/:id/url` | 5-min signed R2 URL | delegates to report-access worker logic |
| `POST /api/me/documents` (multipart) | doc row | R2 vault via BFF stream |
| `POST /api/onboarding/*` | draft save/resume, quiz submit → snapshot draft, KYC files | onboarding tables |
| `POST /api/intents` (orders/triggers/decisions/spends) | intent row | `client_behaviour_actions` (existing) |
| `GET /api/research/funds` | ranked funds | scheme master (phase 2) |

Computation rules: allocation %, gains, XIRR are read from stored reports
(never recomputed client-side differently); FIRE/what-if sliders recompute
client-side from stored plan inputs only for preview, labelled illustrative.

## 8. Frontend implementation rules

- Server state: tiny `useOverview()`-style hooks over fetch (no React Query
  in v1); cache = in-memory + `staleTime` 30s refetch on focus (mirrors app).
- Routing: history API via a 30-line router (paths in §5); anchors scroll
  within Plan; scroll restoration on back.
- Charts are hand-rolled SVG (Bars/Line/Donut/Gauge exist) — no chart lib.
- Code-splitting per route (Pages serves one SPA; lazy page chunks).
- A11y: focus rings everywhere, `prefers-reduced-motion`, aria on tabs/
  switches/menus, table headers scoped, colour never sole carrier
  (status pills carry icons+text).
- Performance budget: initial JS < 150 KB gz (current gallery build 92 KB gz
  for everything), fonts self-hosted subset (Inter + Fragment Mono woff2),
  no images except logo + fund logos (cached).

## 9. Deployment (zero cost)

Pages project `kaliwealth-web` (custom domain `app.kaliwealth.in`) +
Worker `kaliwealth-web-api` (same-origin `/api` via Pages Functions proxy
or route). Secrets via `wrangler secret`: `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, OTP provider keys.
Weekly cron Worker pings Supabase REST (free-tier pause avoidance).
Demo route `/demo` serves the auto-tour console with fixture data —
no auth, no writes, `SAMPLE DATA` chip forced on.

## 10. Build phases & acceptance

| Phase | Scope | Gate |
|---|---|---|
| 0 | Tokens + component kit + gallery (done) | Gallery screenshots approved |
| 1 | Pages vs fixtures: Dashboard, Portfolio, Plan, Reports/SIPs, Tax, Documents, Settings (done as previews) | Page-by-page visual sign-off |
| 2 | BFF worker + auth (OTP + legacy password) + overview wiring | Real client login shows Snapshot/Goals populated |
| 3 | Onboarding flow (§6.2) + preview interstitial | End-to-end on test number; quiz → archetype matches app |
| 4 | Intents: orders/triggers, plan changes, journal, spends writes | Adviser-console visibility of every intent |
| 5 | Research + Messages; vault unlock; report signed URLs | Phase-2 review |

**Verify per phase:** `npm run typecheck` + `vite build` green; gallery
regression screenshots; manual pass at 1440px and 390px widths.

## 11. Risks & open decisions

- Supabase free pause + 1 GB storage ceiling → keep-alive cron; move
  documents to R2 early (already the plan).
- Phone-OTP costs at scale (MSG91/WhatsApp) — start with SMS-only India,
  WhatsApp opt-in later (matches Foliyo's split).
- Foliyo's preview uses invented numbers; ours computes — needs the
  financial-plan engine ported carefully (§6.7 what-if) or numbers will
  drift from the app's. Port, don't rewrite: `financialPlan.ts` is canonical.
- Insurance language: reminder-only in v1 (no comparison/advice) — copy
  review required before Family readiness ships.
- Session storage on web: httpOnly `__Host` cookie via BFF (not
  localStorage) — decided; legacy password sessions map onto it too.
