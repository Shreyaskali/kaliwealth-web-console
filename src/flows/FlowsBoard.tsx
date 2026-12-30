import { Badge, Card, Icon, PageHeader } from "../components";

/** Visual UX-flow maps (mockup board). Nodes are screens; arrows are transitions. */
function Flow({ title, tag, nodes }: { title: string; tag: string; nodes: string[] }) {
  return (
    <Card style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.01em" }}>{title}</span>
        <Badge tone="lime">{tag}</Badge>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {nodes.map((n, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{
              padding: "8px 13px", borderRadius: 9, fontSize: 12.5, fontWeight: 500,
              background: i === 0 ? "var(--ink)" : "var(--card)",
              color: i === 0 ? "var(--paper)" : "var(--ink-2)",
              border: `1px solid ${i === 0 ? "var(--ink)" : "var(--line-2)"}`,
              boxShadow: i === 0 ? undefined : "var(--shadow-card)",
            }}>{n}</span>
            {i < nodes.length - 1 && <span style={{ color: "var(--faint)", display: "flex" }}>{Icon.arrowUpRight({ size: 14 })}</span>}
          </span>
        ))}
      </div>
    </Card>
  );
}

export default function FlowsBoard() {
  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "36px 28px 90px" }}>
      <PageHeader title="UX flows" />
      <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "-10px 0 26px", maxWidth: "68ch", lineHeight: 1.65 }}>
        Every key journey as a node chain. Dark node = entry. All flows were designed against the
        Foliyo demo console + onboarding audit and the Expo app LLD — interaction notes under each flow.
      </p>

      <Flow title="First-run onboarding" tag="Foliyo shell · our instruments" nodes={[
        "Age band", "Investments band", "Preview interstitial (health · FIRE · archetype)",
        "Name + WhatsApp OTP gate", "Archetype quiz (auto-advance)", "Financials", "Goals",
        "Bank statement (skippable)", "KYC upload", "Archetype result → Dashboard",
      ]} />
      <p style={{ fontSize: 12.5, color: "var(--muted)", margin: "-4px 0 20px 4px" }}>
        Value before identity: two answers unlock a computed preview; the OTP gate sits mid-funnel, not at the door.
      </p>

      <Flow title="Returning login" tag="OTP primary" nodes={[
        "Sign in (phone OTP)", "Legacy PAN password? → forced change", "Dashboard",
      ]} />

      <Flow title="Daily check" tag="Dashboard" nodes={[
        "Plan hero (corpus · retirement · FIRE year)", "Investments card + allocation bar",
        "Insights + gauges", "Goals % row", "Journal preview", "Tap card → its page",
      ]} />

      <Flow title="Portfolio review" tag="Holdings" nodes={[
        "Asset tabs (MF · Stocks · Others · Tax)", "Growth chart (period toggle)",
        "Funds list (search · sort)", "Allocation / sector / cost panels",
      ]} />

      <Flow title="Plan changes (Regular → Direct)" tag="Behaviour" nodes={[
        "Summary bars + tax estimate", "What to sell → Why sell it ▾", "Mark done",
        "What to invest → Why this fund ▾", "Intent saved → KaliWealth console",
      ]} />

      <Flow title="Plan exploration" tag="One scroll page" nodes={[
        "Hero + anchor tabs", "Where it takes you (Try what-if sliders)", "F.I.R.E card",
        "Risk + allocation (ideal vs current)", "Goals", "Move out", "Investment plan",
      ]} />

      <Flow title="Orders & triggers" tag="Team-reviewed" nodes={[
        "Orders table (••• menu)", "New intent", "KaliWealth review", "BSE 2FA authorise", "Status updates",
      ]} />

      <Flow title="Vault unlock" tag="Documents" nodes={[
        "Vault (count badge)", "Passphrase entry (eye toggle)", "Unlocked grid", "View / upload → status chips",
      ]} />

      <Flow title="Spend leak review" tag="Behaviour" nodes={[
        "Leak detector KPIs", "Category table", "Subscription review → intent to KaliWealth",
      ]} />

      <Flow title="Demo auto-tour (sales)" tag="Marketing" nodes={[
        "/demo entry", "Auto-cycle pages (~6s)", "Any tap stops tour", "CTA: Get started → onboarding",
      ]} />
    </div>
  );
}
