/**
 * Local-dev fixture dataset. Served ONLY when KW_DEMO=1 (worker env) —
 * never in production. Shape mirrors GET /api/me/overview (app types).
 */

export const DEMO_EMAIL = "demo@kaliwealth.in";
export const DEMO_PASSWORD = "kaliwealth-demo";

const cid = "demo-client-1";
const sid = "demo-snapshot-1";

const holdings = [
  { scheme: "Parag Parikh Flexi Cap Fund — Direct Growth", amc: "Parag Parikh", units: 4210.55, nav: 86.42, value: 363860, invested: 285000 },
  { scheme: "Quant Small Cap Fund — Direct Growth", amc: "Quant", units: 1890.12, nav: 214.7, value: 405760, invested: 310000 },
  { scheme: "HDFC Mid-Cap Opportunities — Direct Growth", amc: "HDFC", units: 2740.4, nav: 158.9, value: 435450, invested: 360000 },
  { scheme: "ICICI Prudential Liquid Fund — Direct Growth", amc: "ICICI Prudential", units: 8120, nav: 36.88, value: 299510, invested: 285000, isDebtLike: true },
  { scheme: "Nippon India Gold Savings Fund", amc: "Nippon India", units: 12500, nav: 13.24, value: 165500, invested: 150000, isDebtLike: true },
];

const months: Array<[string, number, number]> = [
  ["2026-01", 2410000, 2050000],
  ["2026-03", 2525000, 2180000],
  ["2026-05", 2479000, 2290000],
  ["2026-07", 2612000, 2405000],
  ["2026-09", 2688000, 2510000],
  ["2026-11", 2840000, 2625000],
];

export const fixtureOverview = {
  demo: true,
  client: { id: cid, name: "Aarav Sharma", email: DEMO_EMAIL, phone: "+91 98765 43210", status: "complete" },
  snapshot: {
    id: sid,
    snapshot_client_id: cid,
    section_1: {
      archetype: "Independent",
      traits: ["Research-first", "Calm in drawdowns", "Goal-led"],
      behavioural_notes:
        "Checks the portfolio monthly, rarely reacts to noise. Needs the reasoning behind a change, not just the change itself.",
    },
    section_2: {
      monthly_income: 185000, existing_investments: 2840000, insurance_coverage: 10000000,
      total_liabilities: 1200000, emergency_fund_months: 6, monthly_emi: 24000,
      other_assets: 1800000, monthly_expenses: 82000, bank_statement_linked: true,
      notes: "Dual income household. Term cover adequate; health cover via employer top-up.",
    },
    section_4: {
      observations:
        "Equity allocation has drifted above plan after two strong years. Emergency cushion is healthy at six months. Retirement is the binding constraint.",
      gap_amount: 1450000,
      on_track_goals: ["Emergency fund"],
      at_risk_goals: ["Retirement at 55", "Home down payment"],
    },
    section_5: {
      recommended_sip: 38500,
      allocation_direction: ["Equity 72%", "Debt 18%", "Gold 5%", "Cash 5%"],
      adviser_notes: "Step up SIP by ₹3,000 each April. Rebalance equity back to 72% at the next review; route the April bonus to the home goal.",
    },
    created_at: "2026-09-14T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
  },
  goals: [
    { id: "g1", snapshot_id: sid, type: "retirement", label: "Retirement at 55", target_amount: 40000000, target_year: 2049, monthly_sip_needed: 38500, saved_amount: 11500000, priority_order: 1 },
    { id: "g2", snapshot_id: sid, type: "home", label: "Home down payment", target_amount: 2500000, target_year: 2029, monthly_sip_needed: 42000, saved_amount: 1150000, priority_order: 2 },
    { id: "g3", snapshot_id: sid, type: "education", label: "Kids' education fund", target_amount: 6000000, target_year: 2038, monthly_sip_needed: 15000, saved_amount: 640000, priority_order: 3 },
    { id: "g4", snapshot_id: sid, type: "other", label: "Emergency fund", target_amount: 492000, target_year: 2026, monthly_sip_needed: 0, saved_amount: 492000, priority_order: 4 },
  ],
  latestReport: null as any,
  reports: months.map(([m, total, invested], i) => ({
    id: `rep-${i}`, snapshot_client_id: cid, report_month: m, total_value: total,
    invested, gain: total - invested, xirr: 13.8,
    holdings: i === months.length - 1 ? holdings : holdings.slice(0, 3),
    source: "fixture", imported_at: `${m}-28T10:00:00Z`,
  })),
  reportFiles: [
    { id: "rf1", snapshot_client_id: cid, report_month: "2026-11", kind: "Statement", r2_key: "clients/demo/portfolio-2026-11.pdf", file_name: "KaliWealth Portfolio Nov 2026.pdf", size_bytes: 248120, uploaded_at: "2026-12-05T10:00:00Z" },
  ],
  documents: [
    { id: "d1", snapshot_client_id: cid, kind: "pan_card", status: "approved", file_name: "pan.pdf", uploaded_at: "2026-09-10T10:00:00Z" },
    { id: "d2", snapshot_client_id: cid, kind: "aadhaar", status: "approved", file_name: "aadhaar.pdf", uploaded_at: "2026-09-10T10:00:00Z" },
    { id: "d3", snapshot_client_id: cid, kind: "bank_proof", status: "approved", file_name: "bank-statement.pdf", uploaded_at: "2026-09-11T10:00:00Z" },
  ],
  sipBook: {
    id: "sip1", snapshot_client_id: cid, as_of: "2026-12-20",
    months: ["2026-09", "2026-10", "2026-11", "2026-12"],
    month_labels: ["SEP 26", "OCT 26", "NOV 26", "DEC 26"],
    sips: [
      { scheme: "Parag Parikh Flexi Cap Fund — Direct Growth", folio: "1234567/89", amounts: [15000, 15000, 15000, 15000], monthly: 15000, last_debit_month: "2026-12", sip_date: 5, active: true },
      { scheme: "Quant Small Cap Fund — Direct Growth", folio: "7654321/09", amounts: [8000, 8000, 8000, 8000], monthly: 8000, last_debit_month: "2026-12", sip_date: 12, active: true },
      { scheme: "HDFC Mid-Cap Opportunities — Direct Growth", folio: "9988776/54", amounts: [10000, 10000, 10000, 0], monthly: 0, last_debit_month: "2026-11", sip_date: 20, active: true },
      { scheme: "ICICI Prudential Liquid Fund — Direct Growth", folio: "1122334/45", amounts: [5500, 5500, 5500, 5500], monthly: 5500, last_debit_month: "2026-12", sip_date: 28, active: true },
    ],
    monthly_total: 28500, monthly_totals: [38500, 38500, 38500, 28500],
    latest_debit_month: "2026-12", active_count: 4, source: "fixture",
  },
  capitalGains: [
    { id: "cg1", snapshot_client_id: cid, fy: "2026-27", scheme: "Parag Parikh Flexi Cap Fund", term: "LT", sell_amount: 450000, taxable_gain: 78000, actual_gain: 82000, sell_date: "2026-11-18" },
    { id: "cg2", snapshot_client_id: cid, fy: "2026-27", scheme: "Axis Bluechip Fund", term: "ST", sell_amount: 120000, taxable_gain: 6400, actual_gain: 6400, sell_date: "2026-10-02" },
  ],
  windfalls: [
    { id: "wf1", snapshot_client_id: cid, goal_id: "g2", amount: 250000, source: "manual", note: "FY26 bonus — home goal", created_at: "2026-04-15T10:00:00Z" },
    { id: "wf2", snapshot_client_id: cid, goal_id: null, amount: 40000, source: "dip", note: "Dip-buy during correction", created_at: "2026-09-08T10:00:00Z" },
  ],
};
fixtureOverview.latestReport = fixtureOverview.reports[fixtureOverview.reports.length - 1];
