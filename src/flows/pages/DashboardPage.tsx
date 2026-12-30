import {
  Badge, Button, Card, DonutChart, Gauge, Icon, PanelHead, Progress, SmoothChart,
  StatCard, StatusBadge, Table, PageHeader, Textarea, ViewAll,
} from "../../components";
import { allocation, documents, goals, holdings, inrL, investor, isDemoMode, journalNotes, reports, series, sips, snapshot } from "../data";
const inr = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;
export default function DashboardPage({ go }: { go: (p: string) => void }) {
  return (
    <div>
      <PageHeader
        title={`Dashboard`}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={Icon.download({ size: 14 })}>Export</Button>
            <Button size="sm" icon={Icon.plus({ size: 14 })}>New goal</Button>
          </>
        }
      />


      {/* Plan hero */}
      <Card style={{ position: "relative", overflow: "hidden", marginBottom: 20 }}>
        <div style={{ position: "absolute", top: -80, right: -60, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(205,224,161,.5), transparent 68%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.02em" }}>{investor.name.split(" ")[0]}, Your Plan</h2>
          <button type="button" onClick={() => go("snapshot")} style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--muted)" }}>See details</button>
        </div>
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 16 }} className="kw-stats">
          {(() => {
            const ret = goals.find((g) => g.type === "Retirement");
            const years = ret ? Math.max(0, ret.year - 2026) : 26;
            const present = ret ? ret.target / Math.pow(1.06, years) : 0;
            return [
              { v: ret ? `₹${(ret.target / 1e7).toFixed(1)} Cr` : "—", l: "needed for retirement", s: present ? `₹${(present / 1e7).toFixed(1)} Cr in today's money` : "" },
              { v: ret ? String(ret.year) : "—", l: "retirement", s: `in ${years} years` },
              { v: ret ? String(ret.year - 7) : "—", l: "F.I.R.E year", s: "" },
            ];
          })().map((t) => (
            <div key={t.l} style={{ border: "1px solid rgba(255,255,255,.65)", borderRadius: 6, padding: "18px 20px", background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)" }}>
              <div className="num" style={{ fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em" }}>{t.v}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6 }}>{t.l}</div>
              {t.s ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{t.s}</div> : null}
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: 20 }} className="kw-charts">
        <Card style={{ position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -70, right: -70, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(205,224,161,.45), transparent 68%)", pointerEvents: "none" }} />
          <div style={{ position: "relative" }}>
            <PanelHead title="Your investments" action={<ViewAll onClick={() => go("holdings")} />} />
            <div className="num" style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.03em" }}>{reports[0] ? inrL(reports[0].value) : "—"}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>
              {reports[0] ? (() => {
                const gain = Number(reports[0].gain ?? 0);
                const pct = reports[0].invested ? (gain / reports[0].invested) * 100 : null;
                return (
                  <>
                    <span style={{ color: "var(--ink-2)", fontWeight: 500 }}>{gain >= 0 ? "▲ +" : "▼ −"}{inrL(Math.abs(gain))}</span>{" "}
                    {pct != null && <Badge tone={gain >= 0 ? "lime" : "red"}>{gain >= 0 ? "+" : "−"}{Math.abs(pct).toFixed(1)}%</Badge>} since you invested
                  </>
                );
              })() : "Awaiting your first statement"}
            </div>
            {allocation.length ? (
              <>
                <div style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", marginTop: 16, border: "1px solid var(--line)" }}>
                  {allocation.map((a, i) => (
                    <span key={a.label} style={{ width: `${(a.value / allocation.reduce((x, y) => x + y.value, 0)) * 100}%`, background: ["var(--ink)", "#7c8272", "var(--lime)", "#d9dec9", "var(--paper-2)"][i % 5] }} />
                  ))}
                </div>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
                  {allocation.map((a, i) => (
                    <span key={a.label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 99, background: ["var(--ink)", "#7c8272", "var(--lime)", "#d9dec9", "var(--paper-2)"][i % 5] }} />
                      {a.label} <strong className="num" style={{ color: "var(--ink-2)" }}>{((a.value / allocation.reduce((x, y) => x + y.value, 0)) * 100).toFixed(1)}%</strong>
                    </span>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </Card>

        <Card>
          <PanelHead title="Need advice?" />
          <Textarea placeholder="Ask KaliWealth" style={{ minHeight: 56 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
            <span style={{ fontSize: 12, color: "var(--faint)" }}>Replies on WhatsApp</span>
            <Button size="sm" icon={Icon.repeat({ size: 14 })}>Send</Button>
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: 20 }} className="kw-stats">
        <Card>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>Where your plan takes you</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 8 }}>{reports.length ? `${inrL(reports[0].value)}` : "—"}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>{reports.length ? `Latest portfolio value · ${reports[0].month}` : "Awaiting your first statement"}</div>
        </Card>
        <Card>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>Portfolio return · XIRR</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 8 }}>{reports[0]?.xirr ?? "—"}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>Portfolio XIRR</div>
        </Card>
        <Card>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>Next: your SIPs</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 8 }}>{sips.length ? `${inr(sips.reduce((s, sp) => s + sp.monthly, 0))} ` : "—"} {sips.length ? <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500 }}>a month</span> : null}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>{sips.length ? `Into ${sips.length} funds` : "No SIP book yet"}</div>
        </Card>
      </div>

      <Card style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <span style={{ width: 38, height: 38, borderRadius: 6, background: "var(--paper-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>{Icon.folder({ size: 17 })}</span>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}><span style={{ fontWeight: 500, fontSize: 13.5 }}>KaliWealth Vault</span><Badge tone="neutral">Locked</Badge></div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>Your private documents · {documents.length} documents · Private to you</div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => go("documents")}>Open Vault</Button>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, marginTop: 20 }} className="kw-charts">
        <Card>
          <PanelHead title="Portfolio dynamics" period />
          <SmoothChart data={series} format={inrL} highlightIndex={10} />
        </Card>
        <Card>
          <PanelHead title="Allocation by AMC" period />
          <DonutChart items={allocation} formatValue={inrL} />
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, marginTop: 20 }} className="kw-tables">
        <Card pad={false} style={{ overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 10px" }}>
            <PanelHead title="Top holdings" action={<ViewAll onClick={() => go("holdings")} />} />
          </div>
          <Table>
            <thead><tr><th>Scheme</th><th className="r">Value</th><th>Status</th></tr></thead>
            <tbody>
              {holdings.slice(0, 4).map((h) => (
                <tr key={h.name}>
                  <td>
                    <div style={{ fontWeight: 500, fontSize: 12.5 }}>{h.name}</div>
                    <div className="muted" style={{ fontSize: 11.5 }}>{h.amc}</div>
                  </td>
                  <td className="r num"><strong>{inrL(h.value)}</strong><div className="muted" style={{ fontSize: 11.5 }}>{h.gain}</div></td>
                  <td><StatusBadge status={h.status} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card pad={false} style={{ overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 10px" }}>
            <PanelHead title="Recent SIP debits" action={<ViewAll onClick={() => go("reports")} />} />
          </div>
          <Table>
            <thead><tr><th>Scheme</th><th className="r">Amount</th><th>Status</th></tr></thead>
            <tbody>
              {sips.slice(0, 3).map((s) => (
                <tr key={s.name}>
                  <td>
                    <div style={{ fontWeight: 500, fontSize: 12.5 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 11.5 }}>{s.day > 0 ? `SIP · ${s.day}th` : "SIP"}</div>
                  </td>
                  <td className="r num"><strong>₹{s.monthly.toLocaleString("en-IN")}</strong></td>
                  <td><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
          <div style={{ padding: "12px 20px 18px", borderTop: "1px solid var(--line)" }}>
            {sips.length ? (
              <Badge tone="lime">₹{sips.reduce((s, sp) => s + sp.monthly, 0).toLocaleString("en-IN")} monthly SIP</Badge>
            ) : (
              <Badge tone="neutral">No SIP book yet</Badge>
            )}
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, marginTop: 20 }} className="kw-charts">
        <Card>
          <PanelHead title="Goals progress" action={<ViewAll label="All goals" onClick={() => go("goals")} />} />
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {goals.slice(0, 3).map((g) => (
              <div key={g.label}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 14 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{g.label}</span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }} className="num">{g.pct}% · {g.savedLabel} of {g.targetLabel} · {g.year}</span>
                </div>
                <div style={{ marginTop: 7 }}><Progress value={g.pct} /></div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <PanelHead title="Analyse your wealth" action={<ViewAll label="Details" />} />
          {isDemoMode ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <Gauge value={82} label="Discipline" />
              <Gauge value={74} label="Wellbeing" />
              <Gauge value={68} label="Performance" />
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { label: "Goals on track", value: goals.length ? `${goals.filter((g) => g.status !== "At risk").length}/${goals.length}` : "—" },
                { label: "Emergency fund", value: snapshot.emergencyMonths ? `${snapshot.emergencyMonths} mo` : "—" },
                { label: "Goal cover", value: goals.length ? `${Math.round((goals.reduce((s, g) => s + g.saved, 0) / Math.max(1, goals.reduce((s, g) => s + g.target, 0))) * 100)}%` : "—" },
              ].map((m) => (
                <div key={m.label} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: "14px 12px", textAlign: "center" }}>
                  <div className="num" style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em" }}>{m.value}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{m.label}</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 14 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500 }}>Quick insight</div>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4, lineHeight: 1.6 }}>
              {snapshot.observations || (isDemoMode ? "Spending is ₹4,200 under April's pace, and the surplus is already routed to the home goal." : "Your adviser's review notes will appear here.")}
            </p>
          </div>
        </Card>
      </div>

      <Card style={{ marginTop: 12 }}>
        <PanelHead title="My journal" action={<ViewAll label="Open journal" onClick={() => go("journal")} />} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-tables">
          {journalNotes().map((n) => (
            <div key={n.title} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{n.title}</span>
                <Badge tone="neutral">{n.tag}</Badge>
              </div>
              <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.6 }}>{n.body}</p>
              <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 8 }}>{n.date} · {investor.name.split(" ")[0]}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
