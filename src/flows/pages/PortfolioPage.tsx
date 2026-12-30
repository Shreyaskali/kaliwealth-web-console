import { useEffect, useMemo, useState } from "react";
import {
  BarsChart, Button, Card, DonutChart, Icon, PanelHead, SearchInput, Segmented, Select, SmoothChart,
  StatCard, StatusBadge, Table, PageHeader, Badge, Progress, KvRows,
} from "../../components";
import { allocation, dataSource, fundHouses, holdings, inrL, reportFiles, reportSources, reports, sectorAlloc, series, sipMonths, sips, topStocks } from "../data";
import { isDemoMode } from "../data";
import { fetchReportUrl } from "../../lib/api";

type View = "holdings" | "reports";

export default function PortfolioPage({ initial = "holdings" }: { initial?: View }) {
  const [view, setView] = useState<View>(initial);
  const [reportSource, setReportSource] = useState<"investwell" | "custom_pipeline">(dataSource);
  useEffect(() => { setReportSource(dataSource); }, [dataSource]);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return holdings.filter((h) => !q || `${h.name} ${h.amc}`.toLowerCase().includes(q));
  }, [query]);
  const visibleReports = reports.filter((r) => (reportSources[r.month] ?? "investwell") === reportSource);
  const visibleReportFiles = reportFiles.filter((f: any) => (f.source ?? "investwell") === reportSource);

  return (
    <div>
      <PageHeader
        title={view === "holdings" ? "Holdings" : "Reports"}
        actions={<Segmented value={view} onChange={setView} options={[
          { key: "holdings", label: "Holdings" },
          { key: "reports", label: "Reports & SIPs" },
        ]} />}
      />

      {view === "holdings" ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 12 }} className="kw-stats">
            <StatCard icon={Icon.wallet({ size: 16 })} label="Current value" value={reports[0] ? inrL(reports[0].value) : "—"} delta={reports[1] && reports[0] ? `${(((reports[0].value - reports[1].value) / Math.max(1, reports[1].value)) * 100).toFixed(1)}%` : undefined} deltaLabel="vs last report" />
            <StatCard icon={Icon.chart({ size: 16 })} label="Invested" value={reports[0] ? inrL(reports[0].invested) : "—"} tint="paper" deltaLabel="cost basis" />
            <StatCard icon={Icon.trend({ size: 16 })} label="Unrealised gain" value={reports[0] ? `${reports[0].gain >= 0 ? "+" : "−"}${inrL(Math.abs(Number(reports[0].gain)))}` : "—"} delta={reports[0]?.xirr ?? undefined} deltaLabel="XIRR" />
            <StatCard icon={Icon.percent({ size: 16 })} label="XIRR" value={reports[0]?.xirr ?? "—"} delta={holdings.length ? `${holdings.length} holdings` : undefined} tint="slate" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 20 }} className="kw-charts">
            <Card>
              <PanelHead title="Portfolio dynamics" period />
              <SmoothChart data={series} format={inrL} highlightIndex={10} />
            </Card>
            <Card>
              <PanelHead title="Allocation by AMC" period />
              <DonutChart items={allocation} formatValue={inrL} />
            </Card>
          </div>

          <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "18px 20px 12px", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>All holdings</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>5 schemes · Nov 2026 statement</div>
              </div>
              <SearchInput value={query} onChange={setQuery} placeholder="Search scheme or AMC…" style={{ width: 260 }} />
            </div>
            <Table>
              <thead><tr><th>Scheme</th><th>Folio</th><th className="r">Units</th><th className="r">NAV</th><th className="r">Value</th><th className="r">Invested</th><th className="r">Gain</th><th>Tax split</th><th>Status</th></tr></thead>
              <tbody>
                {visible.map((h) => (
                  <tr key={h.name}>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: 12.5 }}>{h.name}</div>
                      <div className="muted" style={{ fontSize: 11.5 }}>{h.amc}</div>
                    </td>
                    <td className="muted num">{h.folio}</td>
                    <td className="r num">{h.units.toLocaleString("en-IN")}</td>
                    <td className="r num muted">{h.nav}</td>
                    <td className="r num"><strong>{inrL(h.value)}</strong></td>
                    <td className="r num muted">{inrL(h.invested)}</td>
                    <td className="r num">{h.gain}</td>
                    <td className="muted" style={{ fontSize: 12 }}>
                      {h.lt != null || h.st != null ? <>LT {h.lt ? inrL(h.lt) : "—"} · ST {h.st ? inrL(h.st) : "—"}</> : "—"}
                      {h.stDays != null && h.stDays > 300 ? <div style={{ color: "var(--amber-text)", fontWeight: 500, fontSize: 11.5 }}>ST lot crosses 365d soon ({h.stDays}d)</div> : null}
                    </td>
                    <td><StatusBadge status={h.status} /></td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr><td colSpan={9} className="muted" style={{ textAlign: "center", padding: 28 }}>No holdings match “{query}”.</td></tr>
                )}
              </tbody>
            </Table>
          </Card>

          {isDemoMode && <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 20 }} className="kw-charts">
            <Card>
              <PanelHead title="Sector allocation" />
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                {sectorAlloc().map((sc) => (
                  <div key={sc.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                      <span>{sc.label}</span>
                      <span className="num" style={{ color: "var(--muted)" }}>{sc.pct}% · {inrL(sc.value)}</span>
                    </div>
                    <div style={{ marginTop: 6 }}><Progress value={sc.pct} /></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <PanelHead title="Fund costs & returns" />
              <KvRows rows={[
                { label: "Expense ratio (wtd. avg.)", value: "0.82%" },
                { label: "Fund costs a year", value: "~₹16,858" },
                { label: "Portfolio XIRR", value: "13.8%" },
              ]} />
              <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6, marginTop: 20 }}>
                Costs are one input to returns. Your adviser reviews each holding on risk-adjusted performance and tax efficiency, not cost alone.
              </p>
              <div style={{ marginTop: 20 }}><Button variant="secondary" size="sm" onClick={() => { window.location.href = "/snapshot"; }}>Review plan</Button></div>
            </Card>
          </div>}

          {isDemoMode && <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 20 }} className="kw-charts">
            <Card pad={false} style={{ overflow: "hidden" }}>
              <div style={{ padding: "18px 20px 10px" }}><PanelHead title="Top stocks in your funds" /></div>
              <Table>
                <thead><tr><th>#</th><th>Stock</th><th className="r">Exposure</th><th className="r">Share</th></tr></thead>
              <tbody>
                  {topStocks().map((st, i) => (
                    <tr key={st.name}>
                      <td className="muted num">{i + 1}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ width: 28, height: 28, borderRadius: 8, background: "var(--paper-2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 }}>{st.name[0]}</span>
                          <span><div style={{ fontWeight: 500, fontSize: 12.5 }}>{st.name}</div><div className="muted" style={{ fontSize: 11.5 }}>{st.sector} · {st.funds} funds</div></span>
                        </div>
                      </td>
                      <td className="r num"><strong>{st.value}</strong></td>
                      <td className="r num muted">{st.pct}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
            <Card>
              <PanelHead title="Fund houses" />
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                {fundHouses().map((fh) => (
                  <div key={fh.label} style={{ display: "flex", alignItems: "center", gap: 11 }}>
                    <span style={{ width: 32, height: 32, borderRadius: 8, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 }}>{fh.label[0]}</span>
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{fh.label} Mutual Fund<div className="muted" style={{ fontSize: 11.5, fontWeight: 400 }}>{fh.funds} fund{fh.funds > 1 ? "s" : ""} · {inrL(fh.value)}</div></span>
                    <span className="num mono" style={{ fontSize: 12, color: "var(--muted)" }}>{fh.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 14 }}>
                <KvRows rows={[
                  { label: "Debt yield inside funds", value: "7.5%" },
                  { label: "Avg. maturity", value: "2.7 yrs" },
                ]} />
              </div>
            </Card>
          </div>}
        </>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-charts">
            <Card pad={false} style={{ overflow: "hidden" }}>
              <div style={{ padding: "18px 20px 10px" }}>
                <PanelHead title="Monthly reports" />
              </div>
              <Table>
                <thead><tr><th>Month</th><th className="r">Value</th><th className="r">Invested</th><th className="r">Gain</th><th className="r">XIRR</th></tr></thead>
                <tbody>
                  {visibleReports.map((r) => (
                    <tr key={r.month}>
                      <td><strong>{r.month}</strong></td>
                      <td className="r num"><strong>{inrL(r.value * 100000 / 100000)}</strong></td>
                      <td className="r num muted">{inrL(r.invested)}</td>
                      <td className="r num">{typeof r.gain === "number" ? `${r.gain >= 0 ? "+" : "−"}${inrL(Math.abs(r.gain))}` : r.gain}</td>
                      <td className="r num">{r.xirr}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>

            <Card>
              <PanelHead title="Statement PDFs" action={
                <Select aria-label="Report source" value={reportSource} onChange={(e) => setReportSource(e.target.value as "investwell" | "custom_pipeline")} style={{ height: 32, width: 180, fontSize: 12.5 }}>
                  <option value="investwell">InvestWell reports</option>
                  <option value="custom_pipeline">Custom reports</option>
                </Select>
              } />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {visibleReportFiles.map((f: any) => (
                  <div key={f.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 36, height: 36, borderRadius: 9, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {Icon.file({ size: 16 })}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
                      <div className="muted" style={{ fontSize: 11.5 }}>{f.month} · {f.size}</div>
                    </div>
                    <Button variant="secondary" size="sm" icon={Icon.download({ size: 14 })} onClick={() => { void fetchReportUrl(f.id).then((u) => { if (u) window.open(u, "_blank"); }); }}>Open</Button>
                  </div>
                ))}
                {visibleReportFiles.length === 0 && (
                  <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>
                    {reportSource === "custom_pipeline"
                      ? "No custom-pipeline reports published for your account yet. Your adviser publishes these after each registrar mailback."
                      : "No InvestWell statements on file for your account yet."}
                  </p>
                )}
              </div>
              {visibleReportFiles.length > 0 && (
                <p style={{ fontSize: 12, color: "var(--faint)", marginTop: 16, lineHeight: 1.6 }}>
                  PDFs open via secure signed links.
                </p>
              )}
            </Card>
          </div>

          {sips.length > 0 ? <Card style={{ marginTop: 20 }}>
            <PanelHead title="SIP book" period />
            <BarsChart
              data={sipMonths.map((m) => ({ label: m.label, value: m.total }))}
              format={(v) => `₹${v.toLocaleString("en-IN")}`}
              highlightIndex={sipMonths.length - 1}
            />
            <div style={{ height: 6 }} />
            <Table>
              <thead><tr><th>Scheme</th><th>Folio</th><th className="r">Monthly</th><th>Debit day</th><th>Last debit</th><th>Status</th></tr></thead>
              <tbody>
                {sips.map((s) => (
                  <tr key={s.name}>
                    <td style={{ fontWeight: 500, fontSize: 12.5 }}>{s.name}</td>
                    <td className="muted num">{s.folio}</td>
                    <td className="r num"><strong>₹{s.monthly.toLocaleString("en-IN")}</strong></td>
                    <td className="muted">{s.day > 0 ? `${s.day}th` : "—"}</td>
                    <td className="muted">{s.last}</td>
                    <td><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card> : <Card style={{ marginTop: 20 }}><PanelHead title="SIP book" /><p style={{ fontSize: 13, color: "var(--muted)" }}>No SIP book imported for your account yet. Your adviser refreshes it weekly from the "My SIP's" export.</p></Card>}
        </>
      )}
    </div>
  );
}
