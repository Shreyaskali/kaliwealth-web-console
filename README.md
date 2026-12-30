# KaliWealth web — components first (Figma approach)

The previous console was deleted entirely. This rebuild follows the Behance
**B2B ERP & Warehouse Management SaaS Dashboard** reference (Nina Dehtiarenko)
at the detailed level, with the **KaliWealth website palette + official logo**
and **no dark green anywhere**.

## Reference audit (all 18 gallery images studied)

Screens: admin dashboard, client cabinet, mobile orders/detail, tablet forms,
marketing page — plus their style-guide frame:

| Reference (Cairn) | KaliWealth mapping |
|---|---|
| Green `#005C43` primary | **Neutral ink `#171A17`** (website `--ink`) — dark green removed |
| Mint `#C2DDD4` success tint | Website sage `#CDE0A1` / lime-soft `#EDF3DC` |
| Blue `#2563EB` info/sent | Soft slate tint `#ECEFF3` (pills stay soft, never saturated) |
| Amber `#CA8A04` warning | Soft amber tint `#F7ECD2` |
| Red `#DC2626` error/debt | Website red `#BE3A2E` (soft tint bg) |
| Ink `#09090B`, Surface `#F4F4F5` | Website ink `#171A17`, paper `#F6F4EE` + dotted grid |
| Urbanist (brand) / Inter (interface) | Inter everywhere + Fragment Mono micro-labels (website fonts) |

Layout/type specs taken from the reference: light grouped sidebar, 32px search
topbar with ⌘K, KPI cards (pastel icon tile · label · value+unit · delta),
thin-bar dynamics chart with one highlighted tooltip point, donut + mono
legend, dense tables (shaded header strip), soft status pills with tiny icons,
segmented controls, row dropdown menus, section-card forms with info banners,
split login with soft gradient brand panel, big light numerals, hairline rules,
dotted-grid panels.

## Structure (components first, flows second)

```
src/tokens.css            design tokens (palette above)
src/icons.tsx             16px line-icon set
src/components/           Logo (official assets) · Button/IconButton ·
                          Input/Field/Search/Select/Textarea · Badge/StatusBadge/Avatar ·
                          Card/PanelHead/ViewAll/PageHeader/Breadcrumb ·
                          StatCard · Segmented/Tabs/Switch/Checkbox/Progress/DropdownMenu ·
                          BarsChart/LineChart/DonutChart · Table/KvRows ·
                          SidebarShell/UserFooter/Topbar ·
                          EmptyState/InfoBanner/Skeleton/Spinner/ErrorState
src/gallery/Gallery.tsx   every component in isolation, all states (/#/components)
src/flows/Login.tsx       flow assembled from components (/#/login)
src/flows/Console.tsx     console shell + sidebar navigation
src/flows/pages/          individual pages (built before backend wiring):
                          Dashboard · Holdings · Reports & SIPs · Tax & gains ·
                          Plan (Snapshot|Goals segmented, app LLD) · Journal ·
                          Orders & triggers · Spends · Documents · Settings
```

## Run

```bash
cd web
npm install
npm run dev        # http://127.0.0.1:5180 — use the bottom-right switcher
npm run typecheck
npm run build
```

## Next steps (after component/flow approval)

1. Remaining flows from the component kit: Portfolio list + detail, Goals,
   My plan (snapshot), SIPs, Reports, Tax, Documents, Settings.
2. Backend: Cloudflare Worker + Hono BFF (`/api/me/overview` pattern from the
   previous build, Supabase JWT verify, service-role server-side) — re-add
   only once flows are approved.
3. BSE transaction flows reuse `n8n/cloudflare/app-register-worker` endpoints.

## Build status (in `web-console/`)

- Phase 2 (BFF + auth) implemented: `worker/` Hono API with httpOnly
  cookie sessions (Supabase password login + refresh + change-password),
  `/api/me/overview` aggregation, demo fixture mode (`KW_DEMO=1` locally,
  `demo@kaliwealth.in` / `kaliwealth-demo`).
- Pages consume live-shaped data via `src/lib/api.ts` + `applyOverview()`
  adapter in `src/flows/data.ts` (fixture fallback when no session data).
- Run: `npm run dev:worker` (demo) + `npm run dev`; production secrets via
  `wrangler secret` (see `worker/.dev.vars.example`).
- Phase 6 in progress: path routing (`/console`, `/portfolio`, `/plan`, …),
  `/demo` auto-tour route, Pages SPA fallback (`public/_redirects`),
  `deploy:pages` script. Deploy itself awaits production Supabase secrets.
