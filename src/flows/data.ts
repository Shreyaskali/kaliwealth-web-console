/**
 * Runtime mode flag. Set once from /api/health at app boot (real mode by
 * default). In production, all fixture/sample values below are NEVER shown —
 * pages render empty/loading states until live data arrives.
 */
export let isDemoMode = false;
export function setDemoMode(v: boolean): void { isDemoMode = v; }
export function demoOnly<T>(value: T, fallback: T): T { return isDemoMode ? value : fallback; }
export function demoList<T>(value: T[]): T[] { return isDemoMode ? value : []; }

/** Local-dev fixture data (mirrors app LLD shapes). Never shown in production. */

export let investor = {
  name: "Aarav Sharma",
  email: "demo@kaliwealth.in",
  phone: "+91 98765 43210",
  pan: "",
  bseClientCode: "",
  archetype: "Independent",
  traits: ["Research-first", "Calm in drawdowns", "Goal-led"],
  behaviouralNotes:
    "Checks the portfolio monthly, rarely reacts to noise. Needs the reasoning behind a change, not just the change itself.",
};

export let snapshot = {
  monthlyIncome: 185000,
  monthlyExpenses: 82000,
  monthlyEmi: 24000,
  leftToInvest: 79000,
  existingInvestments: 2840000,
  insuranceCoverage: 10000000,
  totalLiabilities: 1200000,
  emergencyMonths: 6,
  otherAssets: 1800000,
  notes: "Dual income household. Term cover adequate; health cover via employer top-up.",
  observations:
    "Equity allocation has drifted above plan after two strong years. Emergency cushion is healthy at six months. Retirement is the binding constraint.",
  gapAmount: 1450000,
  onTrack: ["Emergency fund"],
  atRisk: ["Retirement at 55", "Home down payment"],
  recommendedSip: 38500,
  allocationDirection: ["Equity 72%", "Debt 18%", "Gold 5%", "Cash 5%"],
  adviserNotes: "Step up SIP by ₹3,000 each April. Rebalance equity back to 72% at the next review; route the April bonus to the home goal.",
  fireNumber: 40000000,
  retirementYear: 2049,
};

export let series = [
  { label: "Jan 2026", value: 241000 }, { label: "Feb 2026", value: 248500 },
  { label: "Mar 2026", value: 252500 }, { label: "Apr 2026", value: 249000 },
  { label: "May 2026", value: 256800 }, { label: "Jun 2026", value: 261200 },
  { label: "Jul 2026", value: 258400 }, { label: "Aug 2026", value: 264900 },
  { label: "Sep 2026", value: 268800 }, { label: "Oct 2026", value: 275100 },
  { label: "Nov 2026", value: 284000 },
];

export let allocation = [
  { label: "HDFC", value: 435450 },
  { label: "Quant", value: 405760 },
  { label: "Parag Parikh", value: 363860 },
  { label: "ICICI Prudential", value: 299510 },
  { label: "Nippon India", value: 165500 },
];

export let holdings = [
  { name: "HDFC Mid-Cap Opportunities", amc: "HDFC Mutual Fund", folio: "9988776/54", units: 2740.4, nav: 158.9, value: 435450, invested: 360000, gain: "+21.0%", status: "Completed", lt: 260000, st: 175450, stDays: 210 },
  { name: "Quant Small Cap Fund", amc: "Quant Mutual Fund", folio: "7654321/09", units: 1890.12, nav: 214.7, value: 405760, invested: 310000, gain: "+30.9%", status: "Pending", lt: null, st: 405760, stDays: 330 },
  { name: "Parag Parikh Flexi Cap", amc: "Parag Parikh", folio: "1234567/89", units: 4210.55, nav: 86.42, value: 363860, invested: 285000, gain: "+27.7%", status: "Completed", lt: 210000, st: 153860, stDays: 290 },
  { name: "ICICI Prudential Liquid", amc: "ICICI Prudential", folio: "1122334/45", units: 8120, nav: 36.88, value: 299510, invested: 285000, gain: "+5.1%", status: "Partial", lt: null, st: null, stDays: null },
  { name: "Nippon India Gold Savings", amc: "Nippon India", folio: "5566778/90", units: 12500, nav: 13.24, value: 165500, invested: 150000, gain: "+10.3%", status: "Completed", lt: null, st: null, stDays: null },
];

export let sips = [
  { name: "Parag Parikh Flexi Cap", folio: "1234567/89", monthly: 15000, day: 5, last: "Dec 2026", status: "Completed", amounts: [15000, 15000, 15000, 15000] },
  { name: "Quant Small Cap", folio: "7654321/09", monthly: 8000, day: 12, last: "Dec 2026", status: "Completed", amounts: [8000, 8000, 8000, 8000] },
  { name: "HDFC Mid-Cap Opportunities", folio: "9988776/54", monthly: 10000, day: 20, last: "Nov 2026", status: "Overdue", amounts: [10000, 10000, 10000, 0] },
  { name: "ICICI Prudential Liquid", folio: "1122334/45", monthly: 5500, day: 28, last: "Dec 2026", status: "Completed", amounts: [5500, 5500, 5500, 5500] },
];

export let sipMonths = [
  { label: "Sep 26", total: 38500 }, { label: "Oct 26", total: 38500 },
  { label: "Nov 26", total: 38500 }, { label: "Dec 26", total: 28500 },
];

export let reports: { month: string; value: number; invested: number; gain: number; xirr: string }[] = [];
export let reportSources: Record<string, string> = {};
export let dataSource: "investwell" | "custom_pipeline" = "investwell";
export let statementAnalysis: any = null;

export let reportFiles = [
  { id: "rf-1", name: "KaliWealth Portfolio Nov 2026.pdf", month: "Nov 2026", size: "248 KB", kind: "Statement" },
  { id: "rf-2", name: "KaliWealth Portfolio Sep 2026.pdf", month: "Sep 2026", size: "231 KB", kind: "Statement" },
];

export let goals = [
  { label: "Retirement at 55", type: "Retirement", target: 40000000, targetLabel: "₹4.00 Cr", savedLabel: "₹1.15 Cr", saved: 11500000, year: 2049, sip: 38500, pct: 29, status: "At risk" },
  { label: "Home down payment", type: "Home", target: 2500000, targetLabel: "₹25.00 L", savedLabel: "₹11.50 L", saved: 1150000, year: 2029, sip: 42000, pct: 46, status: "On track" },
  { label: "Kids' education fund", type: "Education", target: 6000000, targetLabel: "₹60.00 L", savedLabel: "₹6.40 L", saved: 640000, year: 2038, sip: 15000, pct: 11, status: "On track" },
  { label: "Emergency fund", type: "Other", target: 492000, targetLabel: "₹4.92 L", savedLabel: "₹4.92 L", saved: 492000, year: 2026, sip: 0, pct: 100, status: "Completed" },
];

export let windfalls = [
  { date: "15 Apr 2026", amount: "₹2,50,000", source: "Bonus", goal: "Home down payment", note: "FY26 bonus routed to home goal" },
  { date: "08 Sep 2026", amount: "₹40,000", source: "Dip-buy", goal: "Unallocated", note: "Deployed during correction" },
];

const _journalNotes = [
  { date: "18 Nov 2026", title: "Didn't touch the portfolio in the fall", body: "Market down 8% — stayed the course. SIPs auto-debited as usual.", tag: "Hold" },
  { date: "02 Sep 2026", title: "Bonus decision", body: "Routed the April bonus to the home goal instead of discretionary spends.", tag: "Decision" },
];

const _decisions = [
  { date: "02 Sep 2026", title: "Step up retirement SIP by ₹3,000", body: "Team-reviewed intent · executes from January SIP.", status: "Completed" },
  { date: "19 Oct 2026", title: "Rebalance equity back to 72%", body: "Drift fix — trim flexi-cap, top up liquid fund.", status: "Pending" },
];

const _orders = [
  { id: "ORD-7394", scheme: "Parag Parikh Flexi Cap", type: "Purchase", amount: "₹15,000", date: "05 Dec 2026", status: "Completed" },
  { id: "ORD-7418", scheme: "Quant Small Cap", type: "XSIP", amount: "₹8,000", date: "12 Dec 2026", status: "Pending" },
  { id: "ORD-7422", scheme: "HDFC Mid-Cap Opportunities", type: "Purchase", amount: "₹10,000", date: "20 Dec 2026", status: "Overdue" },
];

const _triggers = [
  { name: "Dip-buy · Nifty −8%", detail: "Deploy ₹40,000 windfall when triggered", status: "Pending" },
  { name: "Rebalance at equity 75%", detail: "Trim to 72% at next review", status: "Pending" },
];

const _spends = [
  { merchant: "Food delivery", detail: "12 transactions · Dec", amount: "₹9,840", status: "Partial" },
  { merchant: "Subscriptions", detail: "5 active · Netflix, Spotify…", amount: "₹3,240", status: "Pending" },
  { merchant: "Fuel & commute", detail: "9 transactions · Dec", amount: "₹6,120", status: "Completed" },
];

const _subscriptions = [
  { name: "OTT streaming bundle", amount: "₹649/mo", status: "Active" },
  { name: "Music streaming", amount: "₹119/mo", status: "Active" },
  { name: "Cloud storage family", amount: "₹459/mo", status: "Active" },
];

export let taxLots = [
  { fy: "2026-27", scheme: "Parag Parikh Flexi Cap", term: "LT", sell: "₹4,50,000", gain: "+₹78,000", date: "18 Nov 2026" },
  { fy: "2026-27", scheme: "Axis Bluechip Fund", term: "ST", sell: "₹1,20,000", gain: "+₹6,400", date: "02 Oct 2026" },
  { fy: "2025-26", scheme: "HDFC Mid-Cap Opportunities", term: "LT", sell: "₹3,10,000", gain: "+₹41,200", date: "11 Feb 2026" },
];

export let documents = [
  { id: "doc-1", name: "PAN card", file: "pan.pdf", date: "10 Sep 2026", status: "Approved" },
  { id: "doc-2", name: "Aadhaar", file: "aadhaar.pdf", date: "10 Sep 2026", status: "Approved" },
  { id: "doc-3", name: "Bank proof", file: "bank-statement.pdf", date: "11 Sep 2026", status: "Approved" },
];

export const inrL = (v: number) => `₹${(v / 100000).toFixed(2)} L`;

/* ---------- live-data adapter (Phase 2) ----------
   Pages import these bindings; applyOverview() swaps fixture values for the
   signed-in investor's rows from /api/me/overview. Sections without a
   backend yet (journal, orders, spends) keep fixture values. */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const monthLabel = (ym: string) => {
  const [y, m] = String(ym).split("-").map(Number);
  return `${MONTHS[(m || 1) - 1]} ${y ?? ""}`;
};
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const DOC_LABEL: Record<string, string> = { pan_card: "PAN card", aadhaar: "Aadhaar", bank_proof: "Bank proof" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function applyOverview(o: any): void {
  if (!o) return;
  if (o.client) {
    investor = {
      ...investor,
      name: o.client.name ?? investor.name,
      email: o.client.email ?? investor.email,
      phone: o.client.phone ?? investor.phone,
      pan: o.client.pan ?? "",
      bseClientCode: o.client.bse_client_code ?? "",
      archetype: o.snapshot?.section_1?.archetype ?? investor.archetype,
      traits: o.snapshot?.section_1?.traits ?? investor.traits,
      behaviouralNotes: o.snapshot?.section_1?.behavioural_notes ?? investor.behaviouralNotes,
    };
  }
  const s1 = o.snapshot?.section_1, s2 = o.snapshot?.section_2, s4 = o.snapshot?.section_4, s5 = o.snapshot?.section_5;
  if (o.snapshot) {
    snapshot = {
      ...snapshot,
      monthlyIncome: s2?.monthly_income ?? snapshot.monthlyIncome,
      monthlyExpenses: s2?.monthly_expenses ?? snapshot.monthlyExpenses,
      monthlyEmi: s2?.monthly_emi ?? snapshot.monthlyEmi,
      leftToInvest: Math.max(0, (s2?.monthly_income ?? 0) - (s2?.monthly_expenses ?? 0) - (s2?.monthly_emi ?? 0)) || snapshot.leftToInvest,
      existingInvestments: s2?.existing_investments ?? snapshot.existingInvestments,
      insuranceCoverage: s2?.insurance_coverage ?? snapshot.insuranceCoverage,
      totalLiabilities: s2?.total_liabilities ?? snapshot.totalLiabilities,
      emergencyMonths: s2?.emergency_fund_months ?? snapshot.emergencyMonths,
      otherAssets: s2?.other_assets ?? snapshot.otherAssets,
      notes: s2?.notes ?? snapshot.notes,
      observations: s4?.observations ?? snapshot.observations,
      gapAmount: s4?.gap_amount ?? snapshot.gapAmount,
      onTrack: s4?.on_track_goals ?? snapshot.onTrack,
      atRisk: s4?.at_risk_goals ?? snapshot.atRisk,
      recommendedSip: s5?.recommended_sip ?? snapshot.recommendedSip,
      allocationDirection: s5?.allocation_direction ?? snapshot.allocationDirection,
      adviserNotes: s5?.adviser_notes ?? snapshot.adviserNotes,
    };
  }
  if (Array.isArray(o.reports) && o.reports.length) {
    series = [...o.reports]
      .sort((a: any, b: any) => String(a.report_month).localeCompare(String(b.report_month)))
      .map((r: any) => ({ label: monthLabel(r.report_month), value: r.total_value ?? 0 }));
    reports = [...o.reports].map((r: any) => ({
      month: monthLabel(r.report_month),
      value: r.total_value ?? 0,
      invested: r.invested ?? 0,
      gain: r.gain != null ? Number(r.gain) : 0,
      xirr: r.xirr != null ? `${r.xirr.toFixed(1)}%` : "—",
    }));
    reportSources = Object.fromEntries(
      o.reports.map((r: any) => [monthLabel(r.report_month), r.source === "custom_pipeline" ? "custom_pipeline" : "investwell"])
    );
  }
  if (o.statement?.result) {
    statementAnalysis = { ...o.statement.result, bank: o.statement.bank, completed_at: o.statement.completed_at };
  }
  const latest = o.latestReport;
  if (latest?.holdings?.length) {
    holdings = latest.holdings.map((h: any) => {
      const g = h.value != null && h.invested ? ((h.value / h.invested - 1) * 100) : null;
      return {
        name: h.scheme, amc: h.amc || "—", folio: h.folio || "—",
        units: h.units ?? 0, nav: h.nav ?? 0, value: h.value ?? 0, invested: h.invested ?? 0,
        gain: g != null ? `${g >= 0 ? "+" : ""}${g.toFixed(1)}%` : "—",
        status: "Completed",
        lt: h.ltValue ?? null, st: h.stValue ?? null, stDays: h.stMaxHoldingDays ?? null,
      };
    });
    const byAmc = new Map<string, number>();
    for (const h of latest.holdings) if (h.value) byAmc.set(h.amc || "Other", (byAmc.get(h.amc || "Other") ?? 0) + h.value);
    allocation = [...byAmc.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }
  if (Array.isArray(o.goals) && o.goals.length) {
    const sorted = [...o.goals].sort((a: any, b: any) => (a.priority_order ?? 99) - (b.priority_order ?? 99));
    goals = sorted.map((g: any) => {
      const pct = g.target_amount ? Math.round(((g.saved_amount ?? 0) / g.target_amount) * 100) : 0;
      const status = pct >= 100 ? "Completed" : g.type === "retirement" && pct < 40 ? "At risk" : "On track";
      return {
        label: g.label, type: cap(String(g.type || "other")),
        target: g.target_amount ?? 0,
        targetLabel: `₹${((g.target_amount ?? 0) / 100000).toFixed(2)} L`,
        savedLabel: inrL(g.saved_amount ?? 0), saved: g.saved_amount ?? 0,
        year: g.target_year, sip: g.monthly_sip_needed ?? 0, pct: Math.min(100, pct), status,
      };
    });
    const ret = goals.find((g: any) => g.type === "Retirement");
    if (ret) snapshot = { ...snapshot, fireNumber: ret.target, retirementYear: ret.year };
  }
  if (Array.isArray(o.windfalls)) {
    const goalLabel = new Map((o.goals ?? []).map((g: any) => [g.id, g.label]));
    windfalls = o.windfalls.map((w: any) => ({
      date: fmtDate(w.created_at), amount: `₹${Number(w.amount).toLocaleString("en-IN")}`,
      source: w.source === "dip" ? "Dip-buy" : cap(String(w.source || "manual")),
      goal: w.goal_id ? (goalLabel.get(w.goal_id) ?? "Unallocated") : "Unallocated",
      note: w.note || "—",
    }));
  }
  if (o.sipBook?.sips?.length) {
    sips = o.sipBook.sips.map((sp: any) => ({
      name: sp.scheme, folio: sp.folio || "—", monthly: sp.monthly || sp.amounts?.[sp.amounts.length - 1] || 0,
      day: sp.sip_date ?? 0, last: sp.last_debit_month ? monthLabel(sp.last_debit_month) : "—",
      status: sp.active ? "Completed" : "Pending", amounts: sp.amounts ?? [],
    }));
    if (o.sipBook.months?.length) {
      sipMonths = o.sipBook.months.map((m: string, i: number) => ({
        label: o.sipBook.month_labels?.[i] ?? monthLabel(m),
        total: o.sipBook.monthly_totals?.[i] ?? 0,
      }));
    }
  }
  if (Array.isArray(o.reportFiles)) {
    reportFiles = o.reportFiles.map((f: any) => ({
      id: f.id,
      name: f.file_name || f.r2_key, month: monthLabel(f.report_month),
      size: f.size_bytes ? `${Math.round(f.size_bytes / 1024)} KB` : "—",
      kind: f.kind || "Statement",
      source: f.source === "custom_pipeline" ? "custom_pipeline" : "investwell",
    }));
    dataSource = reportFiles.some((f: any) => f.source === "custom_pipeline") ? "custom_pipeline" : "investwell";
  }
  if (Array.isArray(o.capitalGains)) {
    taxLots = o.capitalGains.map((l: any) => ({
      fy: l.fy, scheme: l.scheme, term: l.term,
      sell: `₹${Number(l.sell_amount ?? 0).toLocaleString("en-IN")}`,
      gain: `${l.taxable_gain >= 0 ? "+" : "−"}₹${Math.abs(l.taxable_gain).toLocaleString("en-IN")}`,
      date: l.sell_date ? fmtDate(l.sell_date) : "—",
    }));
  }
  if (Array.isArray(o.documents)) {
    documents = o.documents.map((d: any) => ({
      id: d.id, name: DOC_LABEL[d.kind] ?? d.kind, file: d.file_name || "—",
      date: fmtDate(d.uploaded_at), status: cap(String(d.status || "uploaded")),
    }));
  }
}

/* Phase 3 depth panels (fixture aggregates until BFF computes them) */
const _sectorAlloc = [
  { label: "Financial Services", pct: 33.1, value: 603000 },
  { label: "Consumer Cyclical", pct: 11.7, value: 213000 },
  { label: "Technology", pct: 10.1, value: 184000 },
  { label: "Healthcare", pct: 8.0, value: 147000 },
  { label: "Communication Services", pct: 7.4, value: 135000 },
];

const _topStocks = [
  { name: "HDFC Bank", sector: "Financial Services", funds: 3, value: "₹1.38 L", pct: "6.7%" },
  { name: "ICICI Bank", sector: "Financial Services", funds: 3, value: "₹1.26 L", pct: "6.1%" },
  { name: "Bharti Airtel", sector: "Communication Services", funds: 3, value: "₹75,268", pct: "3.7%" },
  { name: "Reliance Industries", sector: "Energy", funds: 3, value: "₹64,198", pct: "3.1%" },
  { name: "Kotak Mahindra Bank", sector: "Financial Services", funds: 3, value: "₹59,854", pct: "2.9%" },
];

const _moveOutFunds = [
  { name: "HDFC Mid-Cap Opportunities", detail: "Mid cap · trailing plan return", amount: "₹3.8 L", tax: "Return review" },
  { name: "Mirae Asset ELSS Tax Saver", detail: "Large cap · holding period check", amount: "₹2.6 L", tax: "Return review" },
];

const _fundHouses = allocation.map((a) => ({
  label: a.label, funds: a.label === "HDFC" ? 2 : 1, value: a.value,
  pct: (a.value / allocation.reduce((x, y) => x + y.value, 0)) * 100,
}));

/* Read-only fixture accessors — empty in production (real customers never see samples). */
export const journalNotes = () => demoList(_journalNotes);
export const decisions = () => demoList(_decisions);
export const orders = () => demoList(_orders);
export const triggers = () => demoList(_triggers);
export const spends = () => demoList(_spends);
export const subscriptions = () => demoList(_subscriptions);
export const sectorAlloc = () => demoList(_sectorAlloc);
export const topStocks = () => demoList(_topStocks);
export const moveOutFunds = () => demoList(_moveOutFunds);
export const fundHouses = () => isDemoMode ? _fundHouses : allocation.map((a) => ({
  label: a.label, funds: a.label === "HDFC" ? 2 : 1, value: a.value,
  pct: (a.value / (allocation.reduce((x, y) => x + y.value, 0) || 1)) * 100,
}));

/* Production guard: blank all mutable fixture bindings when not in demo mode.
   applyOverview() fills them from the signed-in investor's real rows. */
export function clearFixturesForProduction(): void {
  if (isDemoMode) return;
  series = []; allocation = []; holdings = []; sips = []; sipMonths = [];
  reports = []; reportSources = {}; dataSource = "investwell"; statementAnalysis = null;
  reportFiles = []; goals = []; windfalls = []; taxLots = []; documents = [];
  snapshot = {
    ...snapshot,
    monthlyIncome: 0, monthlyExpenses: 0, monthlyEmi: 0, leftToInvest: 0,
    existingInvestments: 0, insuranceCoverage: 0, totalLiabilities: 0, emergencyMonths: 0,
    otherAssets: 0, notes: "", observations: "", gapAmount: 0, onTrack: [], atRisk: [],
    recommendedSip: 0, allocationDirection: [], adviserNotes: "",
    fireNumber: 0, retirementYear: 0,
  };
  investor = { ...investor, name: "", email: "", phone: "", pan: "", bseClientCode: "", archetype: "", traits: [], behaviouralNotes: "" };
}
