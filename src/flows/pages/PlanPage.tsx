import { useMemo, useRef, useState } from "react";
import {
  Badge, Button, Card, DonutChart, Icon, InfoBanner, KvRows, LineChart, PanelHead,
  Progress, Slider, StatCard, StatusBadge, Table, PageHeader,
} from "../../components";
import { allocation, goals, holdings, inrL, investor, moveOutFunds, sips, snapshot, windfalls } from "../data";
import { isDemoMode } from "../data";
import { createIntent } from "../../lib/api";

const inr = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;

/* ---------------- Snapshot (archetype + cash flow + recommendations) ---------------- */

function Waterfall() {
  const steps = [
    { label: "Monthly income", value: snapshot.monthlyIncome, tone: "income" as const },
    { label: "Household expenses", value: -snapshot.monthlyExpenses, tone: "out" as const },
    { label: "EMI / loans", value: -snapshot.monthlyEmi, tone: "out" as const },
    { label: "Left to invest", value: snapshot.leftToInvest, tone: "result" as const },
  ];
  const max = snapshot.monthlyIncome;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {steps.map((s) => (
        <div key={s.label} style={{ display: "grid", gridTemplateColumns: "170px 1fr 110px", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{s.label}</span>
          <div style={{ height: 10, borderRadius: 5, background: "var(--paper-2)", overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 5,
              background: s.tone === "result" ? "var(--lime)" : s.tone === "income" ? "var(--ink)" : "var(--card)",
              width: `${Math.min(100, (Math.abs(s.value) / max) * 100)}%`,
              border: s.tone === "out" ? "1px solid var(--line-2)" : "none",
              boxSizing: "border-box",
            }} />
          </div>
          <span className="num" style={{ textAlign: "right", fontSize: 13, fontWeight: 500 }}>
            {s.value < 0 ? "−" : ""}{inr(Math.abs(s.value))}
          </span>
        </div>
      ))}
    </div>
  );
}

function SnapshotSection() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card dark>
        <div className="eyebrow" style={{ color: "var(--lime)" }}>Investor archetype</div>
        <div style={{ fontSize: 36, fontWeight: 500, letterSpacing: "-0.03em", marginTop: 10, lineHeight: 1.1 }}>
          {investor.archetype}<span style={{ color: "var(--red)" }}>.</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
          {investor.traits.map((t) => (
            <span key={t} style={{ fontSize: 12, fontWeight: 500, padding: "5px 11px", borderRadius: 7, border: "1px solid rgba(246,244,238,.28)", color: "var(--paper)" }}>{t}</span>
          ))}
        </div>
        <p style={{ fontSize: 13.5, color: "#b9bcb0", marginTop: 18, maxWidth: "62ch", lineHeight: 1.65 }}>{investor.behaviouralNotes}</p>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 12 }} className="kw-stats">
        <StatCard icon={Icon.wallet({ size: 16 })} label="Monthly income" value={inr(snapshot.monthlyIncome)} deltaLabel="household" />
        <StatCard icon={Icon.chart({ size: 16 })} label="Existing investments" value={inrL(snapshot.existingInvestments)} tint="paper" deltaLabel="at snapshot" />
        <StatCard icon={Icon.checkCircle({ size: 16 })} label="Emergency fund" value={`${snapshot.emergencyMonths} months`} delta="Healthy" deltaLabel="cushion" />
        <StatCard icon={Icon.percent({ size: 16 })} label="Insurance cover" value={inrL(snapshot.insuranceCoverage)} tint="slate" deltaLabel={`liabilities ${inrL(snapshot.totalLiabilities)}`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-charts">
        <Card>
          <PanelHead title="Monthly cash flow" />
          <Waterfall />
          <div style={{ borderTop: "1px solid var(--line)", marginTop: 18, paddingTop: 14 }}>
            <KvRows rows={[
              { label: "Other assets (property, gold)", value: inr(snapshot.otherAssets) },
              { label: "Total liabilities", value: inr(snapshot.totalLiabilities) },
              { label: "Bank statement linked", value: "Yes" },
            ]} />
          </div>
        </Card>
        <Card soft>
          <PanelHead title="Recommendations" />
          <p style={{ fontSize: 13.5, lineHeight: 1.65 }}>
            Recommended SIP <strong>{inr(snapshot.recommendedSip)}/month</strong>
          </p>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 20 }}>
            {snapshot.allocationDirection.map((a) => <Badge key={a} tone="lime">{a}</Badge>)}
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: 14 }}>{snapshot.adviserNotes}</p>
        </Card>
      </div>

      <Card>
        <PanelHead title="Observations" action={<Badge tone="red">Gap {inr(snapshot.gapAmount)}</Badge>} />
        <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.7, maxWidth: "78ch" }}>{snapshot.observations}</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 16 }} className="kw-tables">
          <div style={{ border: "1px solid var(--line)", borderRadius: 6, padding: "14px 16px" }}>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 10 }}>On track</div>
            {snapshot.onTrack.map((g) => (
              <div key={g} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, padding: "3px 0" }}>
                <span style={{ color: "var(--ink-2)", display: "flex" }}>{Icon.check({ size: 14 })}</span>{g}
              </div>
            ))}
          </div>
          <div style={{ border: "1px solid var(--line)", borderRadius: 6, padding: "14px 16px" }}>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 10 }}>At risk</div>
            {snapshot.atRisk.map((g) => (
              <div key={g} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, padding: "3px 0" }}>
                <span style={{ color: "var(--red)", display: "flex" }}>{Icon.alert({ size: 14 })}</span>{g}
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- What-if projection ("Try what-if") ---------------- */

function fvSeries(monthlySip: number, annualReturnPct: number, years: number, startCorpus: number) {
  const r = annualReturnPct / 100 / 12;
  const pts: { label: string; value: number }[] = [];
  let corpus = startCorpus;
  pts.push({ label: `${2026}`, value: corpus });
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) corpus = corpus * (1 + r) + monthlySip;
    pts.push({ label: `${2026 + y}`, value: corpus });
  }
  return pts;
}

function TakesYouSection() {
  const [sip, setSip] = useState(snapshot.recommendedSip);
  const [ret, setRet] = useState(10);
  const years = 20;
  const base = useMemo(() => fvSeries(sip, ret, years, snapshot.existingInvestments), [sip, ret]);
  const high = useMemo(() => fvSeries(sip, ret + 2.2, years, snapshot.existingInvestments), [sip, ret]);
  const endBase = base[base.length - 1].value;
  const endHigh = high[high.length - 1].value;
  const chartData = base.map((p, i) => ({ label: p.label, value: p.value }));
  const fmtCr = (v: number) => `₹${(v / 1e7).toFixed(1)} Cr`;

  return (
    <Card>
      <PanelHead title={`Where this plan takes you by ${2026 + years}`} period />
      <div className="num" style={{ fontSize: 26, fontWeight: 500, letterSpacing: "-0.02em" }}>
        {fmtCr(endBase)} <span style={{ color: "var(--faint)", fontWeight: 400 }}>–</span> {fmtCr(endHigh)}
      </div>
      <div style={{ marginTop: 14 }}>
        <LineChart data={chartData} format={fmtCr} compare={high} />
      </div>
      <div style={{ display: "flex", gap: 18, fontSize: 12.5, color: "var(--muted)", marginTop: 6 }}>
        <span>— Base case ({ret}% a year) · <strong className="num" style={{ color: "var(--ink-2)" }}>{fmtCr(endBase)}</strong></span>
        <span>— Historical lens ({(ret + 2.2).toFixed(1)}% a year) · <strong className="num" style={{ color: "var(--ink-2)" }}>{fmtCr(endHigh)}</strong></span>
      </div>
      <div style={{ display: "flex", gap: 22, flexWrap: "wrap", borderTop: "1px solid var(--line)", marginTop: 18, paddingTop: 16 }}>
        <Slider label="Monthly SIP" value={sip} min={5000} max={100000} step={500} onChange={setSip} format={(v) => inr(v)} />
        <Slider label="Assumed return" value={ret} min={6} max={14} step={0.5} onChange={setRet} format={(v) => `${v.toFixed(1)}%`} />
      </div>
      <p style={{ fontSize: 12, color: "var(--faint)", marginTop: 10 }}>Illustrative projection from today's corpus + SIP. Markets don't cooperate linearly — the KaliWealth team reviews the path, not just the endpoint.</p>
    </Card>
  );
}

/* ---------------- Goals ladder ---------------- */

function GoalsSection() {
  const [order, setOrder] = useState(goals.map((g) => g.label));
  const byLabel = new Map(goals.map((g) => [g.label, g]));
  const ordered = order.map((l) => byLabel.get(l)!).filter(Boolean);
  function move(i: number, dir: -1 | 1) {
    const next = [...order];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 12 }} className="kw-stats">
        <StatCard icon={Icon.target({ size: 16 })} label="Goals tracked" value={String(goals.length)} deltaLabel="nearest 2026" />
        <StatCard icon={Icon.wallet({ size: 16 })} label="Saved so far" value={inrL(goals.reduce((s, g) => s + g.saved, 0))} tint="paper" deltaLabel={`of ${inrL(goals.reduce((s, g) => s + g.target, 0))} targeted`} />
        <StatCard icon={Icon.repeat({ size: 16 })} label="Combined SIP needed" value={inr(goals.reduce((s, g) => s + g.sip, 0))} deltaLabel="per month, all goals" />
        <StatCard icon={Icon.percent({ size: 16 })} label="Overall funded" value={`${Math.round((goals.reduce((s, g) => s + g.saved, 0) / goals.reduce((s, g) => s + g.target, 0)) * 100)}%`} tint="slate" deltaLabel="saved ÷ targeted" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-charts">
        {ordered.map((g, i) => (
          <Card key={g.label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <div className="eyebrow">{g.type} · Priority {i + 1}</div>
                <div style={{ fontSize: 16, fontWeight: 500, letterSpacing: "-0.015em", marginTop: 6 }}>{g.label}</div>
              </div>
              <StatusBadge status={g.status} />
            </div>
            <div style={{ margin: "16px 0 8px" }}><Progress value={g.pct} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 4, fontSize: 12.5, color: "var(--muted)" }}>
              <span className="num">{g.savedLabel} saved</span>
              <span className="num">{g.pct}% · by {g.year}</span>
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 14, alignItems: "center" }}>
              <Badge tone="neutral">{inrL(Math.max(0, g.target - g.saved))} to go</Badge>
              {g.sip > 0 ? <Badge tone="lime">{inr(g.sip)}/mo needed</Badge> : null}
              <span style={{ marginLeft: "auto", display: "inline-flex", gap: 4 }}>
                <Button variant="secondary" size="sm" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
                <Button variant="secondary" size="sm" disabled={i === ordered.length - 1} onClick={() => move(i, 1)}>↓</Button>
              </span>
            </div>
          </Card>
        ))}
      </div>
      <Card pad={false} style={{ overflow: "hidden" }}>
        <div style={{ padding: "18px 20px 10px" }}><PanelHead title="Goal Foundry" /></div>
        <Table>
          <thead><tr><th>Date</th><th>Goal</th><th>Source</th><th>Note</th><th className="r">Amount</th></tr></thead>
          <tbody>
            {windfalls.map((w) => (
              <tr key={w.date + w.amount}>
                <td className="muted">{w.date}</td>
                <td style={{ fontWeight: 500, fontSize: 12.5 }}>{w.goal}</td>
                <td><Badge tone="lime">{w.source}</Badge></td>
                <td className="muted">{w.note}</td>
                <td className="r num"><strong>{w.amount}</strong></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <InfoBanner>Ordering matters: your ranking decides which goals get assets and surplus first. The retirement planner uses the same order.</InfoBanner>
    </div>
  );
}

/* ---------------- Page (anchor-scroll structure) ---------------- */

const ANCHORS: { id: string; label: string }[] = [
  { id: "snapshot", label: "Snapshot" },
  { id: "takes-you", label: "Where it takes you" },
  { id: "fire", label: "F.I.R.E" },
  { id: "risk", label: "Risk profile" },
  { id: "allocation", label: "Allocation" },
  { id: "goals", label: "Goals" },
  { id: "review", label: "Holdings review" },
  { id: "investment", label: "Investment plan" },
];

export default function PlanPage() {
  const [sentFunds, setSentFunds] = useState<Record<string, boolean>>({});
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const ret = goals.find((g) => g.type === "Retirement");
  const fireYear = (ret?.year ?? 2049) - 7;
  const achievedPct = ret ? Math.round((snapshot.existingInvestments / ret.target) * 100) : 0;

  const scrollTo = (id: string) => refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  const section = (id: string) => (el: HTMLDivElement | null) => { refs.current[id] = el; };

  return (
    <div>
      <PageHeader title="Plan" actions={<Button variant="secondary" size="sm" onClick={() => scrollTo("snapshot")}>Edit my details</Button>} />

      {/* hero */}
      <Card style={{ position: "relative", overflow: "hidden", marginBottom: 14 }}>
        <div style={{ position: "absolute", top: -80, right: -60, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(205,224,161,.5), transparent 68%)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <h2 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.022em" }}>Your plan.</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 16 }} className="kw-stats">
            <div style={{ border: "1px solid rgba(255,255,255,.65)", borderRadius: 6, padding: "18px 20px", background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)" }}>
              <div className="num" style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{ret ? `₹${(ret.target / 1e7).toFixed(1)} Cr` : "—"}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6 }}>needed for retirement</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{ret ? `₹${(ret.target / Math.pow(1.06, Math.max(0, ret.year - 2026)) / 1e7).toFixed(1)} Cr in today's money` : ""}</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,.65)", borderRadius: 6, padding: "18px 20px", background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)" }}>
              <div className="num" style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{ret?.year ?? "—"}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6 }}>retirement</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{ret ? `in ${Math.max(0, ret.year - 2026)} years` : ""}</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,.65)", borderRadius: 6, padding: "18px 20px", background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)" }}>
              <div className="num" style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{fireYear}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6 }}>F.I.R.E year</div>
            </div>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 14 }}>Made by KaliWealth · 18 Nov</p>
        </div>
      </Card>

      {/* anchor tabs */}
      <div style={{
        position: "sticky", top: 57, zIndex: 5, background: "rgba(246,244,238,.92)", backdropFilter: "blur(8px)",
        display: "flex", gap: 4, overflowX: "auto", padding: "8px 0", marginBottom: 14,
      }}>
        {ANCHORS.map((a) => (
          <button key={a.id} type="button" onClick={() => scrollTo(a.id)} style={{
            padding: "7px 12px", borderRadius: 8, border: "none", background: "transparent",
            fontSize: 13, fontWeight: 500, color: "var(--muted)", whiteSpace: "nowrap", cursor: "pointer",
          }}>{a.label}</button>
        ))}
      </div>

      <div ref={section("snapshot")} style={{ scrollMarginTop: 130 }}>
        <SnapshotSection />
      </div>

      <div ref={section("takes-you")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <TakesYouSection />
      </div>

      <div ref={section("fire")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <Card>
          <PanelHead title="F.I.R.E: when work becomes optional" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-stats">
            <div>
              <div className="num" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.03em" }}>{fireYear}</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>F.I.R.E achieved</div>
            </div>
            <div>
              <div className="num" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.03em" }}>{ret ? inrL(ret.target) : "—"}</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>Corpus needed then</div>
            </div>
            <div>
              <div className="num" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.03em" }}>{achievedPct}%</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>F.I.R.E achieved today</div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}><Progress value={achievedPct} height={8} /></div>
        </Card>
      </div>

      <div ref={section("risk")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <Card>
          <PanelHead title="Family risk profile" />
          <div style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.02em" }}>Moderate-Aggressive</div>
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: 8, maxWidth: "62ch" }}>
            Comfortable with equity swings in exchange for long-term growth; debt only for goals inside 3 years.
            This profile sets your ideal allocation below.
          </p>
        </Card>
      </div>

      <div ref={section("allocation")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-charts">
          <Card>
            <PanelHead title="Ideal asset allocation for you" />
            <div style={{ display: "flex", height: 14, borderRadius: 99, overflow: "hidden", border: "1px solid var(--line)" }}>
              <span style={{ width: "72%", background: "var(--ink)" }} />
              <span style={{ width: "18%", background: "var(--lime)" }} />
              <span style={{ width: "10%", background: "var(--paper-2)" }} />
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 20, fontSize: 12.5, color: "var(--muted)" }}>
              <span>Equity <strong className="num" style={{ color: "var(--ink-2)" }}>72%</strong></span>
              <span>Debt <strong className="num" style={{ color: "var(--ink-2)" }}>18%</strong></span>
              <span>Cash <strong className="num" style={{ color: "var(--ink-2)" }}>10%</strong></span>
            </div>
            <div style={{ marginTop: 16 }}>
              <KvRows rows={[
                { label: "Large cap", value: "42%" },
                { label: "Mid cap", value: "20%" },
                { label: "International", value: "10%" },
                { label: "Debt (short)", value: "18%" },
                { label: "Cash", value: "10%" },
              ]} />
            </div>
          </Card>
          <Card>
            <PanelHead title="Allocation by AMC (current)" period />
            <DonutChart items={allocation} formatValue={inrL} />
          </Card>
        </div>
      </div>

      <div ref={section("goals")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <GoalsSection />
      </div>

      <div ref={section("review")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <Card>
          <PanelHead title="Holdings to review" action={<Badge tone="amber">Tax-aware timing</Badge>} />
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65, marginTop: -6 }}>
            These two holdings have trailed the plan's expected return path. Any change is phased around the
            ₹1.25L annual LTCG exemption so tax doesn't erode your returns — reviewed with the KaliWealth team.
          </p>
{isDemoMode && (          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
            {moveOutFunds().map((f) => (
              <div key={f.name} style={{ display: "flex", alignItems: "center", gap: 12, border: "1px solid var(--line)", borderRadius: 6, padding: "13px 16px", flexWrap: "wrap" }}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: "var(--amber-tint)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500 }}>{f.name[0]}</span>
                <span style={{ flex: 1, minWidth: 180 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{f.name}</span>
                  <span className="muted" style={{ display: "block", fontSize: 12 }}>{f.detail} · {f.amount}</span>
                </span>
                <Badge tone="amber">{f.tax}</Badge>
                <Button variant="secondary" size="sm" disabled={sentFunds[f.name]}
                  onClick={() => { void createIntent({ kind: "drift_fix", note: `Move out of ${f.name} (${f.detail})` }).then(() => setSentFunds((prev) => ({ ...prev, [f.name]: true }))).catch(() => undefined); }}>
                  {sentFunds[f.name] ? "Sent ✓" : "Discuss review"}
                </Button>
              </div>
            ))}
          </div>)}
        </Card>
      </div>

      <div ref={section("investment")} style={{ scrollMarginTop: 130, marginTop: 20 }}>
        <Card pad={false} style={{ overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 10px" }}>
            <PanelHead title="Monthly SIP plan" action={<Badge tone="lime">{inr(65000)}/month across {sips.length} funds</Badge>} />
          </div>
          <Table>
            <thead><tr><th>Fund</th><th>Category</th><th className="r">Monthly</th></tr></thead>
            <tbody>
              {sips.map((s) => (
                <tr key={s.name}>
                  <td style={{ fontWeight: 500, fontSize: 12.5 }}>{s.name}</td>
                  <td className="muted">{s.folio !== "—" ? "In your portfolio" : "New allocation"}</td>
                  <td className="r num"><strong>{inr(s.monthly)}/mo</strong></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
