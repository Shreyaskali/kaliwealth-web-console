import { useState, type ReactNode } from "react";
import {
  Avatar, Badge, BarsChart, Button, Card, Checkbox, DonutChart, DropdownMenu, EmptyState,
  Field, Icon, IconButton, InfoBanner, Input, KvRows, Logo, LogoMark, PageHeader, PanelHead,
  Progress, SearchInput, Segmented, Select, SidebarShell, Skeleton, StatCard, StatusBadge,
  Switch, Table, Tabs, Textarea, Topbar, UserFooter, ViewAll, LineChart,
} from "../components";

function Spec({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 14 }}>
        <h2 style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.015em" }}>{title}</h2>
        {note ? <span style={{ fontSize: 12, color: "var(--faint)" }}>{note}</span> : null}
      </div>
      <div style={{
        background: "rgba(255,255,255,.65)", border: "1px solid var(--line)", borderRadius: 12,
        padding: 22, backgroundImage: "radial-gradient(rgba(23,26,23,.06) 1px, transparent 1px)", backgroundSize: "20px 20px",
      }}>
        {children}
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", padding: "8px 0" }}>
      <span className="mono" style={{ width: 110, fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--faint)", flexShrink: 0 }}>{label}</span>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>{children}</div>
    </div>
  );
}

export default function Gallery() {
  const [seg, setSeg] = useState<"month" | "year">("month");
  const [tab, setTab] = useState<"holdings" | "sips">("holdings");
  const [sw, setSw] = useState(true);
  const [cb, setCb] = useState(true);
  const [q, setQ] = useState("");

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "36px 28px 80px" }}>
      <div className="eyebrow">KaliWealth · Design system v1</div>
      <h1 style={{ fontSize: 34, fontWeight: 500, letterSpacing: "-0.032em", lineHeight: 1.15, marginTop: 10 }}>
        Components first<span style={{ color: "var(--red)" }}>.</span>
      </h1>
      <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 10, maxWidth: "62ch" }}>
        Every UI component in isolation — all states, sizes and tones — before flows are assembled from them.
        Palette: website paper/sage/ink/lime logo. Type: Inter (interface) + Fragment Mono (micro-labels).
        No dark green anywhere.
      </p>

      <Spec title="Logo" note="official asset only — never redrawn">
        <Row label="On light">
          <Logo height={34} />
        </Row>
        <Row label="On dark">
          <span style={{ background: "var(--ink)", borderRadius: 10, padding: "10px 16px", display: "inline-flex" }}>
            <Logo variant="dark" height={30} />
          </span>
        </Row>
        <Row label="Mark">
          <LogoMark size={34} />
          <LogoMark size={22} />
        </Row>
      </Spec>

      <Spec title="Buttons" note="primary ink neutral · secondary hairline · lime accent">
        <Row label="Primary">
          <Button>Primary</Button>
          <Button icon={Icon.plus({ size: 15 })}>Create order</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </Row>
        <Row label="Secondary">
          <Button variant="secondary">Secondary</Button>
          <Button variant="secondary" icon={Icon.download({ size: 15 })}>Export</Button>
        </Row>
        <Row label="Lime / Ghost">
          <Button variant="lime">Lime</Button>
          <Button variant="ghost">Ghost</Button>
        </Row>
        <Row label="Sizes">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Row>
        <Row label="Icon buttons">
          <IconButton label="Search">{Icon.search({ size: 16 })}</IconButton>
          <IconButton label="Notifications">{Icon.bell({ size: 16 })}</IconButton>
          <IconButton label="More" bordered={false}>{Icon.dots({ size: 18 })}</IconButton>
        </Row>
      </Spec>

      <Spec title="Inputs" note="38px · 8px radius · ink focus ring in lime-soft">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, maxWidth: 640 }}>
          <Field label="Full name" hint="As on PAN">
            <Input placeholder="Aarav Sharma" defaultValue="Aarav Sharma" />
          </Field>
          <Field label="Email" error="Enter a valid email">
            <Input invalid placeholder="you@example.com" defaultValue="aarav@" />
          </Field>
          <Field label="Search">
            <SearchInput value={q} onChange={setQ} placeholder="Search schemes…" />
          </Field>
          <Field label="Select">
            <Select defaultValue="a">
              <option value="a">Equity — large cap</option>
              <option value="b">Equity — flexi cap</option>
              <option value="c">Debt — liquid</option>
            </Select>
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Notes" hint="Shown to the KaliWealth team only">
              <Textarea placeholder="Anything the KaliWealth team should know…" />
            </Field>
          </div>
        </div>
      </Spec>

      <Spec title="Badges & status" note="soft tints, tiny icon, never saturated blocks">
        <Row label="Tones">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="lime">Lime tint</Badge>
          <Badge tone="ink">Ink</Badge>
          <Badge tone="red">Red tint</Badge>
          <Badge tone="amber">Amber tint</Badge>
          <Badge tone="slate">Slate tint</Badge>
          <Badge tone="solid-lime">Solid lime</Badge>
        </Row>
        <Row label="Statuses">
          <StatusBadge status="Completed" />
          <StatusBadge status="Paid" />
          <StatusBadge status="Pending" />
          <StatusBadge status="Partial" />
          <StatusBadge status="Overdue" />
          <StatusBadge status="At risk" />
        </Row>
        <Row label="Avatar">
          <Avatar name="Aarav Sharma" />
          <Avatar name="Priya Sharma" size={28} bg="var(--paper-2)" />
          <Avatar name="K" size={40} bg="var(--lime-soft)" />
        </Row>
      </Spec>

      <Spec title="Stat cards" note="pastel icon tile · value + unit · delta line">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          <StatCard icon={Icon.wallet({ size: 16 })} label="Current value" value="₹28,40,000" delta="5.7%" deltaLabel="vs last report" />
          <StatCard icon={Icon.chart({ size: 16 })} label="Invested" value="₹26,25,000" delta="8.2%" deltaLabel="overall gain" tint="paper" />
          <StatCard icon={Icon.alert({ size: 16 })} label="Goals at risk" value="2" delta="38.4%" deltaDir="down" deltaLabel="need attention" tint="amber" />
          <StatCard icon={Icon.percent({ size: 16 })} label="XIRR" value="13.8" unit="%" delta="1.2%" deltaLabel="this quarter" tint="slate" />
        </div>
      </Spec>

      <Spec title="Controls" note="segmented · tabs · switch · checkbox · progress · menu">
        <Row label="Segmented">
          <Segmented value={seg} onChange={setSeg} options={[{ key: "month", label: "This month" }, { key: "year", label: "This year" }]} />
          <Segmented value={seg} onChange={setSeg} size="sm" options={[{ key: "month", label: "Company" }, { key: "year", label: "Store" }]} />
        </Row>
        <Row label="Tabs">
          <Tabs value={tab} onChange={setTab} options={[{ key: "holdings", label: "Holdings", count: 5 }, { key: "sips", label: "SIPs", count: 4 }]} />
        </Row>
        <Row label="Switch">
          <Switch checked={sw} onChange={setSw} label="Notifications" />
          <span style={{ fontSize: 13, color: "var(--muted)" }}>{sw ? "On" : "Off"}</span>
        </Row>
        <Row label="Checkbox">
          <Checkbox checked={cb} onChange={setCb} label="Remember me" />
          <Checkbox checked={false} onChange={() => undefined} label="Empty" />
        </Row>
        <Row label="Progress">
          <span style={{ width: 220, display: "inline-block" }}><Progress value={68} /></span>
          <span style={{ width: 220, display: "inline-block" }}><Progress value={32} /></span>
        </Row>
        <Row label="Menu">
          <DropdownMenu items={[
            { icon: Icon.eye({ size: 15 }), label: "View" },
            { icon: Icon.repeatIcon({ size: 15 }), label: "Repeat" },
            { icon: Icon.download({ size: 15 }), label: "Download" },
          ]} />
          <span style={{ fontSize: 12, color: "var(--faint)" }}>click ···</span>
        </Row>
      </Spec>

      <Spec title="Charts" note="thin bars + tooltip marker · donut + mono legend · soft line">
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 28, alignItems: "start" }}>
          <div>
            <PanelHead title="Portfolio value" period />
            <BarsChart
              data={[
                { label: "Jan 2026", value: 2410000 }, { label: "Mar 2026", value: 2525000 },
                { label: "May 2026", value: 2479000 }, { label: "Jul 2026", value: 2612000 },
                { label: "Sep 2026", value: 2688000 }, { label: "Nov 2026", value: 2840000 },
              ]}
              format={(v) => `₹${(v / 100000).toFixed(2)} L`}
              highlightIndex={5}
            />
          </div>
          <div>
            <PanelHead title="Allocation by AMC" period />
            <DonutChart items={[
              { label: "HDFC", value: 435450 }, { label: "Quant", value: 405760 },
              { label: "Parag Parikh", value: 363860 }, { label: "ICICI Prudential", value: 299510 },
            ]} formatValue={(v) => `₹${(v / 100000).toFixed(2)} L`} />
          </div>
        </div>
        <div style={{ marginTop: 28, maxWidth: 620 }}>
          <PanelHead title="Goal funding" />
          <LineChart
            data={[
              { label: "Jan", value: 22 }, { label: "Mar", value: 31 }, { label: "May", value: 29 },
              { label: "Jul", value: 41 }, { label: "Sep", value: 52 }, { label: "Nov", value: 64 },
            ]}
            format={(v) => `${v}%`}
            annotations={[{ index: 3, label: "Step-up executed" }]}
          />
        </div>
      </Spec>

      <Spec title="Table & detail rows" note="dense · shaded header · tabular numbers">
        <Card pad={false} style={{ overflow: "hidden" }}>
          <div style={{ padding: "16px 18px 8px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>Top holdings</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Latest imported statement</div>
            </div>
            <ViewAll />
          </div>
          <Table>
            <thead><tr><th>Scheme</th><th className="r">Value</th><th className="r">Gain</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td><strong>HDFC Mid-Cap</strong><div className="muted" style={{ fontSize: 11.5 }}>HDFC Mutual Fund</div></td><td className="r num"><strong>₹4,35,450</strong></td><td className="r num">+21.0%</td><td><StatusBadge status="Completed" /></td></tr>
              <tr><td><strong>Quant Small Cap</strong><div className="muted" style={{ fontSize: 11.5 }}>Quant Mutual Fund</div></td><td className="r num"><strong>₹4,05,760</strong></td><td className="r num">+30.9%</td><td><StatusBadge status="Pending" /></td></tr>
              <tr><td><strong>Parag Parikh Flexi Cap</strong><div className="muted" style={{ fontSize: 11.5 }}>Parag Parikh</div></td><td className="r num"><strong>₹3,63,860</strong></td><td className="r num">+27.7%</td><td><StatusBadge status="Partial" /></td></tr>
            </tbody>
          </Table>
        </Card>
        <div style={{ marginTop: 18, maxWidth: 360 }}>
          <Card soft style={{ padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Finance</div>
            <KvRows tinted rows={[
              { label: "Current value", value: "₹28,40,000" },
              { label: "Invested", value: "₹26,25,000" },
              { label: "Goals at risk", value: "2 goals", tone: "red" },
            ]} />
          </Card>
        </div>
      </Spec>

      <Spec title="Shell pieces" note="sidebar groups · topbar · page header · user row">
        <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", border: "1px solid var(--line)", borderRadius: 12, overflow: "hidden" }}>
          <SidebarShell
            groups={[
              { label: "Overview", items: [
                { id: "dash", label: "Dashboard", icon: Icon.dashboard({ size: 16 }) },
                { id: "pf", label: "Portfolio", icon: Icon.chart({ size: 16 }) },
              ] },
              { label: "General", items: [
                { id: "notif", label: "Notifications", icon: Icon.bell({ size: 16 }), badge: "2" },
                { id: "set", label: "Settings", icon: Icon.settings({ size: 16 }) },
              ] },
            ]}
            activeId="dash"
            onNavigate={() => undefined}
            help={{ title: "Need help?", lines: ["hello@kaliwealth.in"] }}
            footer={<UserFooter name="Aarav Sharma" email="demo@kaliwealth.in" />}
          />
          <div style={{ background: "var(--paper)" }}>
            <Topbar crumb={["Console", "Dashboard"]} search="" onSearch={() => undefined} avatarName="Aarav Sharma" rightChip={<Badge tone="lime">₹28.40 L</Badge>} />
            <div style={{ padding: 22 }}>
              <PageHeader title="Dashboard" sub="Overview of your key investment metrics" actions={<Button size="sm" icon={Icon.download({ size: 14 })}>Export</Button>} />
              <InfoBanner>This is a component specimen — buttons and search here are inert by design.</InfoBanner>
            </div>
          </div>
        </div>
      </Spec>

      <Spec title="Feedback" note="empty · skeleton · banner · error">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <EmptyState title="No reports yet" body="Monthly portfolio reports will appear here after KaliWealth imports your statement." action={<Button size="sm">Capture a renewal</Button>} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Skeleton height={44} />
            <Skeleton height={14} width="70%" />
            <Skeleton height={14} width="50%" />
            <InfoBanner>Details are pulled from your profile. You can edit them in Settings.</InfoBanner>
          </div>
        </div>
      </Spec>
    </div>
  );
}
