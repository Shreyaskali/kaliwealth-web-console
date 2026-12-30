# Foliyo.ai — deep design research (for the KaliWealth web console)

*Researched live in-browser, 26 Dec 2026: homepage (full scroll), client
sign-in, and the onboarding funnel walked step-by-step. Step/question/option
inventories below were extracted from the onboarding's own scripts
(`app.js`, `diy-intro.js`) — the parts behind the OTP gate are documented
from those step definitions, not submitted with real data.*

---

## 1. Brand & tokens (measured from the live DOM)

| Token | Foliyo value | KaliWealth equivalent |
|---|---|---|
| Body font | "Foliyo Sans" (custom sans, system fallback) | **Inter** (website font) |
| Ink / text | `#0F2D21` deep green-ink, body `rgb(36,65,53)` | Website ink `#171A17` — **no dark green** |
| Primary action | `#1F5FD6` blue pill buttons | Neutral ink button (our rule) — blue only as soft info tint |
| Background | White `#FFFFFF`, soft sections `#F4F7F4`-ish grey-green wash | Paper `#F6F4EE` + dotted grid |
| Stats band | Pale blue-grey `#EDF2F8`-ish strip, hairline cell dividers | Paper-2 strip, same 1px-grid pattern |
| Headlines | 700 weight, tight tracking (−0.02em), 48px hero / 30px section | Inter 500–600, tight tracking |
| Body copy | 18px / 1.55, muted green-grey | 13–15px in console, 16–18px marketing |
| Buttons | Full pills (`border-radius: 9999px`), white on blue | ERP rectangles 8px in console; pills only on marketing |

**Logo:** small leaf mark (orange outline) + lowercase bold wordmark.
Ours: official lime-sparkle `kaliwealth.` asset — always the real file.

## 2. Homepage structure (top → bottom)

1. **Sticky header** — logo left; Pricing · Investment Research · Tools ▾ ·
   Sign in · blue pill "Get Started →". Tools dropdown = 9 calculators.
2. **Hero** — huge headline left ("Your money deserves an advisor who works
   for **you.**" — last word in blue), hand-drawn family illustration +
   short para + pill CTA + text link on the right. Extremely airy: ~40%
   of the viewport is empty white space.
3. **Trust stats band** — full-width pale strip, 4 cells split by hairlines:
   big value (18–20px semibold) over 13px muted label.
4. **Founder credibility block** — photo card left (name + SEBI RIA no. as
   caption), right: 3-cell stat card (15 years · ₹500 Cr+ · 250+ families),
   then "PREVIOUSLY" micro-label with employer logo chips + role lines.
5. **Comparison table** — 3 columns (point label · "Their advice" muted ·
   "Foliyo" ink), hairline row separators. Pure typography, no icons.
6. **Interactive ending-value chart** — the homepage's live demo moment:
   card with title + info icon, saving badge top-right ("+₹1.25 Cr in your
   pocket", soft blue pill), legend (solid vs grey line), segmented
   **20 Years / 10 Years** toggle that re-computes the two lines, dashed
   baseline grid, assumptions line under the chart, two big end-values
   with the delta in blue.
7. **Feature grid** — 2-col hairline-divided list, each cell: small mint
   circle-check icon + semibold title + one-line muted desc.
8. **Asset-class cards** — 3×2 grid, white cards radius ~16, pastel icon
   tiles (blue/mint/pink/amber/lavender/green) + title + muted line.
9. **How it works** — numbered steps (upload CAS → get plan/allocation/
   retirement roadmap → vault + advisor support), then a browser-frame
   mock with skeleton-shimmer blocks that resolves into a dashboard.
10. **Conversations** — 3 video cards (thumbnail, play button, guest name
    + role under each).
11. **Team cards** — 3 role cards (icon in grey circle, title, one-liner).
12. **FAQ accordion** — hairline rows, `+` rotation to `−`.
13. **Tools directory** — 3×2 calculator cards, blue text-links with `→`,
    then "Popular hubs" pill chips row.
14. **Dark CTA + footer** — deep-green band, pill CTA, checkmark trust row;
    footer grouped link columns on white.

**Homepage patterns worth stealing:** hairline-grid stat bands, comparison
table as pure type, animated comparison chart with a period toggle, pastel
icon tiles on white cards, generous whitespace, one accent word per headline.

## 3. Sign-in (`/client/signin/`)

- Centered white card (~480px) on white: logo in header only.
- **Phone OTP, no passwords.** Country-code select fused to the number
  input (+91 default, ~35 countries), placeholder formatted `98765 43210`.
- Full-width blue pill "Send code"; helper copies explain SMS (India) vs
  WhatsApp (outside India). "New to Foliyo? Get started free" link.
- Secondary card below: "Prefer your phone?" + Google Play button.
- Footer: SEBI registration line, help/privacy/terms text links.

## 4. Onboarding — the interactive funnel (the important part)

Title: *"Build your financial plan in 10 minutes"*. Two routes share the
first two questions, then fork: **DIY** (self-serve plan + preview) and
**Advisor** (longer questionnaire → book a call).

### Shell (every step)

- **Left rail (desktop):** logo, step list with filled-dot (current) /
  hollow-dot (upcoming) indicators. DIY rail: About you → Your investing
  style → Portfolio health. Advisor rail: About you → Your family →
  Your money → Your goals → Risk & returns → Book your call.
- **Top-right:** thin progress track, blue fill, mono-ish "% done" text.
  DIY percent map: basics 10% → wealth 15% → preview 20% → identity/OTP 30%
  → plan 55% → risk 60% → risk result 70% → connect 75%.
- **Trust card** pinned bottom-left of the rail: lock icon + "100%
  confidential. Foliyo is a fiduciary fee-only SEBI Investment Adviser…"
- **Question block:** 28px semibold question, one muted explanatory line,
  then big option cards — full-width rows (~56px), white, radius ~16,
  soft shadow, radio circle left, semibold label. **Selecting auto-advances**
  (no Next button). A circular back button appears bottom-left after step 1.

### Step inventory

**Shared opening (both routes)**

1. *How old are you?* — "Your age shapes how your plan invests." Bands:
   Below 30 · 30–40 · 40–50 · Above 50 (mapped to ages 27/35/45/55).
2. *How much are your current investments?* — sub: "Mutual Funds, Stocks,
   PMS, FD combined". Bands: Below ₹15L · ₹15–25L · ₹25L–1Cr · ₹1–5Cr ·
   ₹5Cr+. (Advisor variant adds "Indian investments".)

**The interactive preview (DIY intro, shown right after those 2 answers)**
This is Foliyo's demo moment — three auto-rotating screens in one card,
topped by 3 segment bars that fill over each screen's dwell time
(8.2s / 6s / 5.2s), swipeable/tappable, ~1s shimmer placeholder first,
animations ~3s ease-out then settle, `prefers-reduced-motion` respected.
Figures are illustrative, not computed from the visitor.

- **Portfolio health** — needle gauge (0–100 ticks) animating to 72/100
  "Healthy" (blue, light→deep cobalt as it fills), then 4 score bars:
  Diversification 61 (amber), Returns 78, Fund selection 88,
  Commission loss 25 (red). Score words: <40 "Needs attention", <70 "Fair",
  else "Healthy".
- **F.I.R.E** — "When work becomes optional": big year **2041** + mint
  chip "at age 44", "You're 24% of the way there" with green progress bar,
  dual line chart (solid green *Your investments* vs dashed blue
  *Needed to stop working*) crossing at a dotted marker labelled
  "F.I.R.E · 2041", year axis 2026→2046, legend under the chart.
- **Rebalance** — third rotating screen in the same card chrome
  (same segment-bar + gradient-glow card treatment).
- CTA: dark-green pill **"Let's Go"** bottom-right; circled back bottom-left.

**Login gate (mid-funnel, step 2.5)** — *after* the preview, before the
questionnaire continues: card with blue-tinted gradient corner glow,
"Your name *" + "WhatsApp mobile number *" (fused country select),
pre-checked consent checkbox ("Get portfolio updates & Fia AI answers on
WhatsApp"), lock note "We'll text you a 6-digit verification code. No
spam, ever." **Send OTP pill stays disabled (grey) until valid.** Then
OTP entry (code format noted in their JS: SMS ends with
`@foliyo.ai #<code>` — WebOTP-friendly).

**DIY route after login**

- *Steps card*: numbered list (1 Your investing style · 2 Portfolio health ·
  3 F.I.R.E: income and expenses · 4 Goals) + encryption consent line.
- *Risk questionnaire (one question at a time)* — 7 questions:
  own income/yr (3 bands) · hypothetical 1-yr outcome (avg/best/worst
  triples) · % of income to invest · % to loans/EMIs · what you mostly
  hold (FDs/MFs/stocks) · objective (protect/balance/grow) · "fell 20% →
  sell all/some/hold/buy more". Age band seeds Q1, income band seeds Q2
  (they skip questions the earlier answers already settle).
- *Risk result*: 5 named profiles — Stability · Conservative · Balanced ·
  Growth · Aggressive Growth — shown as a meter.
- *Connect, Up next card* pointing at the next module.

**Advisor route after login** (6 themes in the rail)

1. Focus areas (retirement/tax only asked if picked) ·
2. Household scope, Profession (Salaried / Startup founder / Own business /
   Retired / Others) · 3. Wealth band + current setup · 4. Age, retire-age
   (By 45/50/55/60/65+/retired), tax scope + tax factors · 5. Household
   income bands (with USD hints for NRIs), city (8 metros + NRI/Others;
   NRI gets country chips + horizon + holdings variants) · 6. Risk
   questionnaire → profile meter → returns projection ("How might your
   wealth grow with Foliyo?" — with-vs-benchmark chart, cf. homepage) →
   Why Foliyo screens → **booking calendar** → confirmation success.

### Onboarding mechanics worth copying

- **Value before identity:** two questions → instant personalised-feeling
  preview → *then* name+OTP gate. Commitment escalates gradually.
- **Auto-advance radio cards** — one tap per question, no forms fatigue.
- **Progress theatre:** segment bars + "% done" + rail dots all reinforce.
- **Preview card chrome:** gradient corner glow, segment tabs that fill
  while dwelling, count-up numbers, semantic bar colors (amber/red only
  on the weak rows), reduced-motion respect.
- **Warmth microcopy:** every question carries a one-line *"why we ask"*.


## 5. The live demo console (`/client/portal/?demo=1`) — clicked through

The homepage dashboard mock is a **real clickable app** (iframe →
`/client/portal/?demo=1#home`). It auto-tours pages every few seconds
until tapped ("Auto tour · tap to explore" pill); tapping hands control
to the visitor ("nothing you do is saved"). Demo sessions expire after a
few minutes and bounce to sign-in. A dashed **SAMPLE DATA** chip sits
top-right of every page; plan state chip "Foliyo Lite · Active" top-left.

**Portal tokens** (measured from their portal CSS): ink `#0F2D21`,
ink-soft `#244135`, muted `#5C6E64`, accent cobalt `#1F5FD6` / deep
`#1748A8` / tint `#EEF3FD`, paper `#F7F8F7`, warm `#F3F5F4`, line
`rgba(15,45,33,.08–.10)`, rust `#B8541A` (logo leaf), good `#1B7F4B`,
bad `#B42318`; radius 4/8/12/20/full; shadows tinted with ink
(sm .03 → lg .12). **Fonts:** "Foliyo Sans" is actually **Manrope**
(variable 200–800, self-hosted), "Foliyo Mono" is **JetBrains Mono**;
type scale: display clamp(32–52px) −0.03em/700, h2 clamp(26–36px),
h3 20–24px, body 17px/1.6, small 14px, labels 12px mono +0.08em.
Rule found in their CSS: client pages get cobalt primary buttons;
staff screens keep ink buttons (`data-fy-ink-buttons`).

**Sidebar** (white, hairline right edge): logo (leaf + wordmark) →
Home (outlined card, active) → Portfolio → Plan ▸ sub-items indented
with no icons (Goals and retirement · Risk profile · Your full plan ·
Family readiness · Your details) → Family → Vault (count badge "5") →
Research → Messages. Bottom: "Advisory support" card (desk name, email
SLA, SEBI RIA), then user row (avatar initial + name + "Profile &
settings"). Portfolio expands its own sub-nav when active: Plan changes ·
Tax & capital gains.

### Home (`#home`)
- Hero plan card (blue-tinted gradient corner): "{Name}, Your Plan" +
  blue "See details" link; 3 inner stat tiles — ₹7 Cr needed for
  retirement (₹1.5 Cr in today's money, value in accent blue) · 2052
  retirement (in 26 years) · 2045 F.I.R.E year (value in ink-green).
- Investments card: oversized ₹34.8 L (₹ sign small, number ~44px,
  unit Lighter), ▲ +₹7.7 L with mint "+28.4%" chip, "since you invested";
  meta row Invested ₹27.1 L · Holdings 11 · Updated 23 Nov; segmented
  allocation bar (blue/teal/ink/amber) with dot legend + % (Mutual funds
  59.2% · Stocks 15.5% · EPF 13.2% · Liquid & FD 12.1%).
- "Need advice?" card: textarea + dark-green WhatsApp **Send** pill
  (WhatsApp glyph), note "Foliyo replies on WhatsApp".
- "From your plan" 3-up cards: Where your plan takes you ₹6.15–8.27 Cr ·
  Moving to Direct plans ₹7,200/yr saved · Next: your SIPs ₹65,000/mo.
- "Your goals" row: Emergency fund 100% Funded · Home down payment 2030
  75% On track · Financial independence 2045 92% — big % numerals,
  status words, progress implied.
- Vault teaser card: lock icon, "Locked", "5 documents · 4 of 5
  essentials · Private to you", **Open Vault** button.
- Footer line: SEBI registration + market-risk disclaimer, mono-small.

### Portfolio (`#portfolio`, tabs: Mutual funds ₹20.6L · Stocks · Others · Tax & gains)
- Asset hero card: big ₹20.6 L, ▲ +₹5.57 L + mint +37.1% chip; meta row
  Invested ₹15 L · Funds 5; allocation segment bar + legend
  (Indian equity 89.2% … Debt 4% · Cash 3.9%).
- Growth card: scope chip "Mutual funds only", one-line verdict with
  green highlighted growth figure, period segmented control
  (1 month / 3 months / This year / **1 year** active / All), area chart
  (blue line + fill, dashed invested baseline, "Joined Foliyo" vertical
  marker with rust chip), end-dot.
- "Your funds · 5" list — NOT a table: each fund row = name (semibold) +
  category + Regular-plan flag chip, right-aligned value + gain/XIRR
  subline; header has Value/Returns + **A–Z sort**; "+ Add manual bank,
  FD or bonds" row.
- Asset allocation panel: "92% equity" headline, category rows with
  left bar segments + ₹ + %; Equity by company size (donut-style split
  list); Sector allocation ranked rows with % and ₹; Top stocks (rank,
  letter avatar, name, sector · n funds, ₹, %; "Show 20 more"); Fund
  houses (logo, n funds, ₹, %); Debt-inside-funds (yield, maturity,
  credit-quality split AAA/AA/not-rated); What your funds cost
  (expense ratio, ₹/yr, commission callout + "See your plan's switches").
- Linked accounts footer row.

### Plan changes (`#portfolio/changes`)
- Summary bars: SIPs ₹65,000/mo segmented bar; Moving out — Funds you
  sell ₹6.4 L bar, "Tax on the sales about up to ₹8,750", legend dots.
- "What to sell" fund rows: logo, name ↗, category dot, **Regular plan**
  amber-tint chip, "Tax ~up to ₹X" chip, blue "Why sell it ▾" expander,
  relative-size bar, full scheme name muted, **Mark done** outline pill.
- "What to invest" mirror rows ("Why this fund ▾") grouped by
  Short-term goals / Long-term / SIPs monthly.

### Tax & capital gains (`#portfolio/tax`)
- Locked/paywalled for non-members: lock card with 3 feature rows —
  "Exact FIFO STCG & LTCG per lot" · "Track your ₹1.25L tax-free equity
  limit" · "Exit load & 90-day LTCG waiting alerts" — plus "Unlock with
  Foliyo" CTA. Member view: exemption-remaining hero ("Tax-free equity
  LTCG limit remaining (FY…)") + per-lot table (ST/LT, gains, exit load).

### Plan (`#plan` + anchors `#plan/risk` etc.)
- Plan switcher chip ("Your plan ▾", accent-tint) above hero card:
  "Your plan." 36px + the same 3 retirement tiles; footer row "Made by
  your advisor · 18 Nov ⓘ" + blue "Edit my details".
- Sticky sub-tab row (text tabs, horizontally scrollable): Where it
  takes you · F.I.R.E · Risk profile · Allocation · Goals · Move out ·
  Investment plan — sidebar sub-items scroll to these anchors.
- "Where this plan takes you by 2046": range ₹6.1 Cr – ₹8.3 Cr (second
  figure larger/green), dual-curve chart (solid historical vs dashed
  base case, shaded gap, end labels), legend with end values, **Try
  what-if** sliders-outline button.
- F.I.R.E card: year 2045, corpus needed ₹5.4 Cr, achieved-today 9%,
  corpus-vs-required chart with Today/F.I.R.E/Retirement markers.
- Family risk profile: "Moderate-Aggressive" + ideal allocation stacked
  bar (Equity 72 / Debt 18 / Cash 10) with ideal-vs-current mini bars.
- Goals: 3 of 3 on track, each goal ₹ + % bar + status line.
- Move out: ₹6.4 L across 2 funds, tax estimate, per-fund rows (ⓘ).
- Investment plan: short-term/long-term fund rows (ⓘ per row), Monthly
  SIP plan ₹65K across 4 funds with per-fund ₹/mo.
- "Your details" anchor lands on an unavailable-form state in demo
  ("Your details form isn't available just now… Your plan is made from it.").

### Family readiness (`#readiness`)
- "The four checks" panel: check-circle (solid ink) + title + mint
  "In place" chip + one-line evidence. Cover rows get bespoke progress:
  thick ink bar to target tick, **hatched/striped segment for
  employer cover (not counted)** with explanation line. Ends with a
  no-sales disclaimer line ("Foliyo does not sell insurance…").

### Vault (`#vault`)
- "Your family vault" + back link. Unlock card: lock tile, "5 documents ·
  Private to you", passphrase input with eye toggle, dark **Unlock Vault**
  pill, blue "Forgot passphrase?" link. (Unlock attempt in demo bounces
  to sign-in — vault is auth-gated even in demo.)

### Research (`#research`)
- Title + one-line scope, SAMPLE DATA chip. Segmented Explore funds /
  Your mix; big search input; 4 pastel collection cards (Foliyo Leaders
  50 funds mint · Consistent Beat 55 blue · Tax Saver 4 peach · Low-Cost
  Index 18 lavender) each with a faint illustrative glyph.
- Browse chips (Equity active blue pill, Index, Hybrid, Global, Debt,
  Cash & Liquid) → "Top Equity Funds" + "All categories" ghost button →
  category text tabs with icons → Sort select (Foliyo Rank / Performance /
  3Y Consistency / Lowest TER / Largest AUM) + period selects (3Y,
  Trailing). Fund rows: AMC logo, name, category · TER · AUM, right
  3Y CAGR big + Leader/rank/beat-% chips, warning flags (Mandate drift,
  Manager change, High cash), "Quick take" + "View details ↗".

### Messages (`#messages`)
- Two stacked cards: (1) WhatsApp AI — "Ask Fia, Foliyo's AI, any time",
  textarea, green WhatsApp **Send** pill + blue "Copy question";
  (2) "Email the Advisory Desk" accordion (expanded): topic input +
  message textarea + send. Below: conversation history with adviser
  answers rendered inline (long-form advice, attachment chip
  `regular-to-direct-plan.pdf · 139 KB`, "Reply" box + Attach files).

### Mechanics worth copying
- **Auto-tour** that cycles pages until the user taps; tapping stops it.
- **Count-up numbers** on load (₹34.8 L counts up), animated bars/charts.
- **"See details ↗"-style blue text links** on every card instead of
  whole-card clicks; info `ⓘ` icons everywhere for "why/how" tolerance.
- **SAMPLE DATA** dashed chip + plan-state chip — honest demo labelling.
- Sidebar sub-items are **scroll anchors** into one long Plan page, not
  separate routes — one page, many stories.
- Everything is left-aligned, sentence-case headings, no subtitles on
  console pages (matches your rule).


## 6. Mapping to the KaliWealth console

**Adopt directly**
- Segment-bars + auto-rotating preview card → our Dashboard "guided tour"
  and the Snapshot archetype reveal (we already compute a real FIRE number
  in SnapshotView — Foliyo's preview is fake; ours can be honest).
- One-question-at-a-time radio cards with auto-advance + rail + % done →
  rebuild the app's onboarding-quiz/financials/goals steps on web with
  this shell (our quiz already feeds the archetype; Foliyo's risk set
  above maps 1:1 onto our 6 archetypes).
- Phone-OTP sign-in with fused country select + consent checkbox →
  replaces email+password; keep our forced-change rule for legacy accounts.
- Demo-console patterns to adopt wholesale: plan hero card (retirement corpus + years + FIRE year tiles), investments card with segmented allocation bar + legend, "From your plan" insight cards, goals % tiles, vault teaser (Locked · n documents), Plan page as one long scroll with anchor sub-tabs (Where it takes you / F.I.R.E / Risk / Allocation / Goals / Move out), Plan changes (why-sell/why-buy rows with tax chips + Mark done), Family readiness checks with hatched employer-cover bars, Research collections + rank chips, Messages (WhatsApp AI card + advisory-desk email + threaded answers), SAMPLE DATA honesty chip, auto-tour that stops on tap, count-up numbers.
- Comparison chart card (toggle recomputes lines, end-value KPIs, saving
  badge) → adapt for client: *"With plan vs without plan"* and the
  Regular→Direct switch saving (we have that engine in-app).
- Hairline stat bands, pastel icon tiles, comparison-as-type tables.

**Adapt, don't copy**
- Their blue pill/dark-green ink → our ink-primary + lime accents (rule:
  no dark green). Their "Foliyo Sans" → Inter.
- Their made-up preview figures → ours computed from real answers
  (archetype, FIRE year, allocation drift) — same theatre, honest math.
- Per your no-subtitles rule: keep Foliyo's *why-we-ask* line inside
  onboarding questions only (it earns its place there); console pages
  stay subtitle-free.

**Skip for now:** marketing homepage, tools directory SEO pages,
podcast/conversations, pricing page — console is product, not marketing.
