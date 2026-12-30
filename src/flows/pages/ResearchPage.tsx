import { useEffect, useState } from "react";
import {
  Badge, Button, Card, DonutChart, Icon, Input, PanelHead, SearchInput, Segmented,
  Select, PageHeader,
} from "../../components";
import { fetchFunds, type FundRow } from "../../lib/api";
import { allocation, inrL } from "../data";

const COLLECTIONS = [
  { title: "Foliyo Leaders", count: "50 funds", tint: "var(--lime-soft)" },
  { title: "Consistent Beat", count: "55 funds", tint: "var(--slate-tint)" },
  { title: "Tax Saver", count: "4 funds", tint: "var(--amber-tint)" },
  { title: "Low-Cost Index", count: "18 funds", tint: "var(--paper-2)" },
];

const BROWSE = ["Equity", "Index", "Hybrid", "Global", "Debt", "Cash & Liquid"];
const CATEGORIES = ["Popular Equity", "Large Cap", "Mid Cap", "Small Cap", "Flexi Cap", "Large & Mid", "Multi Cap", "ELSS", "Value", "Focused", "Sectoral"];

type SortKey = "rank" | "cagr" | "ter" | "aum";

export default function ResearchPage() {
  const [funds, setFunds] = useState<FundRow[]>([]);
  const [query, setQuery] = useState("");
  const [browse, setBrowse] = useState("Equity");
  const [category, setCategory] = useState("Popular Equity");
  const [sort, setSort] = useState<SortKey>("rank");
  const [period, setPeriod] = useState("3Y");
  const [openTake, setOpenTake] = useState<string | null>(null);
  const [mode, setMode] = useState<"explore" | "mix">("explore");

  useEffect(() => {
    fetchFunds().then(setFunds).catch(() => setFunds([]));
  }, []);

  const visible = funds
    .filter((f) => {
      const q = query.trim().toLowerCase();
      const catOk = category === "Popular Equity" || f.category.toLowerCase().includes(category.replace(" Cap", "").toLowerCase()) || f.category.toLowerCase().includes(category.split(" ")[0].toLowerCase());
      return catOk && (!q || `${f.name} ${f.category}`.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sort === "cagr") return (b.cagr3 ?? -1) - (a.cagr3 ?? -1);
      if (sort === "ter") return (a.ter ?? 99) - (b.ter ?? 99);
      if (sort === "aum") return (b.aumCr ?? 0) - (a.aumCr ?? 0);
      return (a.rank ?? 99) - (b.rank ?? 99);
    });

  return (
    <div>
      <PageHeader
        title="Research"
        actions={<Segmented value={mode} onChange={setMode} options={[
          { key: "explore", label: "Explore funds" },
          { key: "mix", label: "Your mix" },
        ]} />}
      />

      {mode === "mix" ? (
        <Card>
          <PanelHead title="Your mix by AMC" />
          <DonutChart items={allocation} formatValue={inrL} />
          <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.6 }}>
            Concentration check lives here once Research is wired to live scheme data — wishlist funds appear alongside what you already hold.
          </p>
        </Card>
      ) : (
        <>
          <SearchInput value={query} onChange={setQuery} placeholder="Search 848 direct funds…" style={{ maxWidth: 520, marginBottom: 20 }} />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
            {COLLECTIONS.map((c) => (
              <button key={c.title} type="button" style={{
                textAlign: "left", background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
                border: "1px solid rgba(255,255,255,.65)", borderRadius: 6, padding: "18px 20px", cursor: "pointer",
                boxShadow: "0 1px 2px rgba(23,26,23,.05)",
              }}>
                <span style={{ width: 34, height: 34, borderRadius: 6, background: c.tint, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {Icon.gem({ size: 16 })}
                </span>
                <span style={{ display: "block", fontSize: 14, fontWeight: 500, marginTop: 12 }}>{c.title}</span>
                <span style={{ display: "block", fontSize: 12, color: "var(--muted)", marginTop: 3 }}>{c.count} · updated monthly</span>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            {BROWSE.map((b) => (
              <button key={b} type="button" onClick={() => setBrowse(b)} style={{
                padding: "7px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 500, cursor: "pointer",
                border: `1px solid ${browse === b ? "var(--ink)" : "var(--line-2)"}`,
                background: browse === b ? "var(--ink)" : "var(--card)",
                color: browse === b ? "var(--paper)" : "var(--muted)",
              }}>{b}</button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 500, letterSpacing: "-0.015em" }}>Top {browse} Funds</h2>
            <span style={{ fontSize: 12.5, color: "var(--faint)" }}>Direct plans · {funds.length} shown</span>
            <span style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} style={{ height: 34, width: 170, fontSize: 12.5 }}>
                <option value="rank">Sort: Foliyo Rank</option>
                <option value="cagr">Performance</option>
                <option value="ter">Lowest TER</option>
                <option value="aum">Largest AUM</option>
              </Select>
              <Select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ height: 34, width: 110, fontSize: 12.5 }}>
                <option>1Y</option><option>3Y</option><option>5Y</option>
              </Select>
              <Select defaultValue="Trailing" style={{ height: 34, width: 120, fontSize: 12.5 }}>
                <option>Trailing</option><option>Rolling</option>
              </Select>
            </span>
          </div>

          <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 6, marginBottom: 14 }}>
            {CATEGORIES.map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)} style={{
                padding: "6px 11px", borderRadius: 7, border: "none", whiteSpace: "nowrap", cursor: "pointer",
                background: category === c ? "var(--lime-soft)" : "transparent",
                color: category === c ? "var(--ink)" : "var(--muted)",
                fontSize: 12.5, fontWeight: 500,
              }}>{c}</button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {visible.map((f) => (
              <Card key={f.name} style={{ padding: "18px 20px" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
                  <span style={{ width: 40, height: 40, borderRadius: 6, background: "var(--paper-2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 500, flexShrink: 0 }}>
                    {f.name[0]}
                  </span>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{f.name}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>
                      Equity / {f.category} · TER {f.ter != null ? `${f.ter.toFixed(2)}%` : "—"} · {f.aumCr != null ? `₹${f.aumCr.toLocaleString("en-IN")} Cr` : "AUM —"}
                    </div>
                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 9 }}>
                      {f.rank != null && <Badge tone="lime">↑ Leader · #{f.rank} of {f.of}</Badge>}
                      {f.beatPct != null && <Badge tone="neutral">Beat {f.beatPct}% of {period}</Badge>}
                      {f.flag && <Badge tone="amber">{f.flag}</Badge>}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div className="num" style={{ fontSize: 19, fontWeight: 500, letterSpacing: "-0.02em" }}>{f.cagr3 != null ? `${f.cagr3.toFixed(2)}%` : "—"}</div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{period} CAGR</div>
                  </div>
                </div>
                {openTake === f.name ? (
                  <div style={{ marginTop: 14, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                    <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
                      Quick take (demo): consistent category-relative returns with costs in line with peers.
                      Your adviser reviews any switch — research here never places an order.
                    </p>
                  </div>
                ) : null}
                <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
                  <Button variant="ghost" size="sm" onClick={() => setOpenTake(openTake === f.name ? null : f.name)}>
                    {openTake === f.name ? "Hide quick take" : "Quick take"}
                  </Button>
                  <Button variant="ghost" size="sm" icon={Icon.arrowUpRight({ size: 13 })}>View details</Button>
                </div>
              </Card>
            ))}
            {visible.length === 0 && (
              <p style={{ fontSize: 13, color: "var(--muted)" }}>No funds match this filter yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
