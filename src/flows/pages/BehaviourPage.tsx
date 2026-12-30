import { useEffect, useState } from "react";
import {
  Badge, BarsChart, Button, Card, DropdownMenu, Field, Icon, InfoBanner, Input, PanelHead,
  Segmented, Select, StatCard, StatusBadge, Table, PageHeader, Tabs, Textarea,
} from "../../components";
import { createIntent, fetchIntents, type Intent, type IntentKind } from "../../lib/api";
import { decisions as fixtureDecisions, isDemoMode, journalNotes, orders, spends, statementAnalysis, subscriptions, triggers } from "../data";
const KIND_LABEL: Record<IntentKind, string> = {
  step_up: "Step up SIP",
  panic_hold: "Panic brake — hold",
  drift_fix: "Drift fix / rebalance",
  glidepath_stp: "Glidepath STP",
  glidepath_swp: "Glidepath SWP",
  guardian: "Guardian update",
};

const INTENT_STATUS_LABEL: Record<string, string> = {
  proposed: "Pending",
  actioned: "Completed",
  dismissed: "Partial",
};

function useIntents() {
  const [intents, setIntents] = useState<Intent[]>([]);
  useEffect(() => {
    fetchIntents().then(setIntents).catch(() => undefined);
  }, []);
  async function add(kind: IntentKind, note?: string, amount?: number | null) {
    const row = await createIntent({ kind, note, amount: amount ?? null });
    setIntents((prev) => [row, ...prev]);
    return row;
  }
  return { intents, add };
}

export function JournalPage() {
  const [tab, setTab] = useState<"notes" | "decisions">("notes");
  const [notes, setNotes] = useState(journalNotes);
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("Note");
  const { intents, add } = useIntents();
  const [kind, setKind] = useState<IntentKind>("drift_fix");
  const [intentNote, setIntentNote] = useState("");
  const [intentBusy, setIntentBusy] = useState(false);

  async function saveNote() {
    if (!title.trim()) return;
    setNotes([{ date: "Today", title: title.trim(), body: body.trim(), tag }, ...notes]);
    setTitle(""); setBody(""); setComposing(false);
  }

  async function propose() {
    setIntentBusy(true);
    try { await add(kind, intentNote.trim() || KIND_LABEL[kind]); setIntentNote(""); }
    catch { /* surfaced by list absence */ }
    finally { setIntentBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Journal" actions={<Button size="sm" icon={Icon.plus({ size: 14 })} onClick={() => setComposing((v) => !v)}>New note</Button>} />
      <Tabs value={tab} onChange={setTab} options={[
        { key: "notes", label: "Notes", count: notes.length },
        { key: "decisions", label: "Decisions", count: fixtureDecisions().length + intents.length },
      ]} />

      {tab === "notes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
          {composing && (
            <Card>
              <PanelHead title="New note" />
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What happened?" /></Field>
                <Field label="Note"><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write it the way you'd want to remember it…" /></Field>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
                  <Field label="Tag">
                    <Select value={tag} onChange={(e) => setTag(e.target.value)} style={{ width: 160 }}>
                      <option>Note</option><option>Decision</option><option>Hold</option>
                    </Select>
                  </Field>
                  <Button size="sm" disabled={!title.trim()} onClick={() => void saveNote()}>Save note</Button>
                </div>
              </div>
            </Card>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }} className="kw-tables">
            {notes.map((n) => (
              <Card key={n.title + n.date}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{n.title}</span>
                  <Badge tone="neutral">{n.tag}</Badge>
                </div>
                <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 8, lineHeight: 1.65 }}>{n.body}</p>
                <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 10 }}>{n.date}</div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "decisions" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
          <Card>
            <PanelHead title="Propose a decision" />
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
              <Field label="Type">
                <Select value={kind} onChange={(e) => setKind(e.target.value as IntentKind)} style={{ width: 210 }}>
                  {Object.entries(KIND_LABEL).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                </Select>
              </Field>
              <Field label="Note">
                <Input value={intentNote} onChange={(e) => setIntentNote(e.target.value)} placeholder="e.g. Rebalance equity back to 72%" style={{ width: 300 }} />
              </Field>
              <Button size="sm" disabled={intentBusy} onClick={() => void propose()}>{intentBusy ? "Sending…" : "Send to KaliWealth"}</Button>
            </div>
            <p style={{ fontSize: 12, color: "var(--faint)", marginTop: 10 }}>Nothing executes from here — every intent is reviewed by the KaliWealth team first.</p>
          </Card>

          {intents.map((it) => (
            <Card key={it.id} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <span style={{ width: 34, height: 34, borderRadius: 9, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {Icon.checkCircle({ size: 16 })}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{KIND_LABEL[it.kind] ?? it.kind}{it.note ? ` — ${it.note}` : ""}</span>
                  <StatusBadge status={INTENT_STATUS_LABEL[it.status] ?? it.status} />
                </div>
                <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 6 }}>
                  {new Date(it.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · sent to KaliWealth
                </div>
              </div>
            </Card>
          ))}

          {fixtureDecisions().map((d) => (
            <Card key={d.title} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <span style={{ width: 34, height: 34, borderRadius: 9, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {Icon.checkCircle({ size: 16 })}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{d.title}</span>
                  <StatusBadge status={d.status} />
                </div>
                <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{d.body}</p>
                <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 6 }}>{d.date} · team-reviewed</div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrdersPage() {
  const { intents, add } = useIntents();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<IntentKind>("step_up");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await add(kind, note.trim() || KIND_LABEL[kind], amount ? Number(amount) : null);
      setOpen(false); setNote(""); setAmount("");
    } catch { /* keep form open */ }
    finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Orders & triggers" actions={<Button size="sm" icon={Icon.plus({ size: 14 })} onClick={() => setOpen((v) => !v)}>New intent</Button>} />
      <InfoBanner>Orders are placed only after KaliWealth review and your BSE authentication. Nothing moves on a trigger alone.</InfoBanner>

      {open && (
        <Card style={{ marginTop: 16 }}>
          <PanelHead title="New intent" />
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <Field label="Type">
              <Select value={kind} onChange={(e) => setKind(e.target.value as IntentKind)} style={{ width: 210 }}>
                {Object.entries(KIND_LABEL).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </Select>
            </Field>
            <Field label="Amount (₹, optional)">
              <Input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="5,000" style={{ width: 150 }} />
            </Field>
            <Field label="Note">
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything the team should know" style={{ width: 260 }} />
            </Field>
            <Button size="sm" disabled={busy} onClick={() => void submit()}>{busy ? "Sending…" : "Send intent"}</Button>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 16, marginTop: 20 }} className="kw-stats">
        <StatCard icon={Icon.file({ size: 16 })} label="Orders this month" value={String(orders().length)} deltaLabel="adviser-reviewed" />
        <StatCard icon={Icon.checkCircle({ size: 16 })} label="Completed" value={String(orders().filter((o) => /completed/i.test(o.status)).length)} tint="paper" deltaLabel="fully allotted" />
        <StatCard icon={Icon.clock({ size: 16 })} label="Awaiting you" value={String(orders().filter((o) => /pending|overdue/i.test(o.status)).length)} tint="amber" deltaLabel="BSE 2FA pending" />
        <StatCard icon={Icon.target({ size: 16 })} label="Active triggers" value={String(triggers().length)} tint="slate" deltaLabel="dip-buy + rebalance" />
      </div>

      <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
        <div style={{ padding: "20px 24px 12px" }}>
          <PanelHead title="Recent orders" />
        </div>
        <Table>
          <thead><tr><th>Order</th><th>Scheme</th><th>Type</th><th className="r">Amount</th><th>Date</th><th>Status</th><th /></tr></thead>
          <tbody>
            {orders().map((o) => (
              <tr key={o.id}>
                <td className="mono num" style={{ fontSize: 12 }}>{o.id}</td>
                <td style={{ fontWeight: 500, fontSize: 12.5 }}>{o.scheme}</td>
                <td className="muted">{o.type}</td>
                <td className="r num"><strong>{o.amount}</strong></td>
                <td className="muted">{o.date}</td>
                <td><StatusBadge status={o.status} /></td>
                <td className="r">
                  <DropdownMenu items={[
                    { icon: Icon.eye({ size: 15 }), label: "View" },
                    { icon: Icon.repeatIcon({ size: 15 }), label: "Repeat" },
                    { icon: Icon.download({ size: 15 }), label: "Download contract note" },
                  ]} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      {intents.length > 0 && (
        <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
          <div style={{ padding: "20px 24px 12px" }}>
            <PanelHead title="Your intents" />
          </div>
          <Table>
            <thead><tr><th>Type</th><th>Note</th><th className="r">Amount</th><th>Status</th></tr></thead>
            <tbody>
              {intents.map((it) => (
                <tr key={it.id}>
                  <td style={{ fontWeight: 500, fontSize: 12.5 }}>{KIND_LABEL[it.kind] ?? it.kind}</td>
                  <td className="muted">{it.note || "—"}</td>
                  <td className="r num">{it.amount != null ? `₹${it.amount.toLocaleString("en-IN")}` : "—"}</td>
                  <td><StatusBadge status={INTENT_STATUS_LABEL[it.status] ?? it.status} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, marginTop: 20 }} className="kw-tables">
        {triggers().map((t) => (
          <Card key={t.name}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{t.name}</div>
                <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>{t.detail}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SpendsPage() {
  const [mode, setMode] = useState<"summary" | "ledger">("summary");
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const { add } = useIntents();
  const st = isDemoMode ? null : statementAnalysis;
  const sum = st?.summary ?? {};
  const inr = (v: number) => `₹${Math.round(Number(v ?? 0)).toLocaleString("en-IN")}`;

  async function review(name: string) {
    try {
      await add("step_up", `Review subscription: ${name}`);
      setSent((s) => ({ ...s, [name]: true }));
    } catch { /* leave button enabled */ }
  }

  if (isDemoMode) {
    return (
      <div>
        <PageHeader title="Spends" actions={<Segmented value={mode} onChange={setMode} options={[
          { key: "summary", label: "Leak detector" },
          { key: "ledger", label: "Subscriptions" },
        ]} />} />
        {mode === "summary" ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 16 }} className="kw-stats">
              <StatCard icon={Icon.chart({ size: 16 })} label="Spends this month" value="₹82,000" deltaLabel="vs ₹86,200 in Nov" />
              <StatCard icon={Icon.alert({ size: 16 })} label="Likely leaks" value="₹9,840" tint="amber" deltaLabel="food delivery — 12 hits" />
              <StatCard icon={Icon.repeat({ size: 16 })} label="Subscriptions" value="₹1,227" deltaLabel="5 active" tint="paper" />
              <StatCard icon={Icon.trend({ size: 16 })} label="Left to invest" value="₹79,000" tint="slate" deltaLabel="after spends + EMI" />
            </div>
            <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
              <div style={{ padding: "20px 24px 12px" }}>
                <PanelHead title="Where money quietly leaves" />
              </div>
              <Table>
                <thead><tr><th>Category</th><th>Detail</th><th className="r">December</th><th>Status</th></tr></thead>
                <tbody>
                  {spends().map((s) => (
                    <tr key={s.merchant}>
                      <td style={{ fontWeight: 500, fontSize: 12.5 }}>{s.merchant}</td>
                      <td className="muted">{s.detail}</td>
                      <td className="r num"><strong>{s.amount}</strong></td>
                      <td><StatusBadge status={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </>
        ) : (
          <Card pad={false} style={{ overflow: "hidden" }}>
            <div style={{ padding: "20px 24px 12px" }}>
              <PanelHead title="Active subscriptions" />
            </div>
            <Table>
              <thead><tr><th>Subscription</th><th className="r">Monthly</th><th>Status</th><th /></tr></thead>
              <tbody>
                {subscriptions().map((s) => (
                  <tr key={s.name}>
                    <td style={{ fontWeight: 500, fontSize: 12.5 }}>{s.name}</td>
                    <td className="r num"><strong>{s.amount}</strong></td>
                    <td><StatusBadge status={s.status} /></td>
                    <td className="r">
                      <Button variant="ghost" size="sm" disabled={sent[s.name]} onClick={() => void review(s.name)}>
                        {sent[s.name] ? "Sent ✓" : "Review"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Spends"
        actions={<Segmented value={mode} onChange={setMode} options={[
          { key: "summary", label: "Summary" },
          { key: "ledger", label: "Detailed ledger" },
        ]} />}
      />
      {!st ? (
        <Card>
          <PanelHead title="Spend analysis" />
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
            No analysed bank statement yet. Once your statement is processed, your income, spending categories and transaction ledger appear here.
          </p>
        </Card>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 16 }} className="kw-stats">
            <StatCard icon={Icon.chart({ size: 16 })} label="Avg monthly spend" value={inr(sum.avg_monthly_spend)} deltaLabel="per month" />
            <StatCard icon={Icon.wallet({ size: 16 })} label="Total spend" value={inr(sum.spend)} tint="paper" deltaLabel={`${sum.months ?? "—"} months · ${st.transaction_count ?? "—"} transactions`} />
            <StatCard icon={Icon.trend({ size: 16 })} label="Savings rate" value={sum.savings_rate_pct != null ? `${sum.savings_rate_pct}%` : "—"} deltaLabel={sum.avg_monthly_income != null ? `avg income ${inr(sum.avg_monthly_income)}` : undefined} />
            <StatCard icon={Icon.repeat({ size: 16 })} label="Avg monthly EMI" value={inr(sum.avg_monthly_emi)} tint="slate" deltaLabel={sum.loan_emi != null ? `${inr(sum.loan_emi)} over period` : undefined} />
          </div>

          {mode === "summary" ? (
            <>
              <Card style={{ marginTop: 20 }}>
                <PanelHead title="Monthly spending" sub={`${String(st.bank ?? "").toUpperCase()} ${st.account_masked ?? ""} · ${st.period?.from ?? ""} to ${st.period?.to ?? ""}`} />
                <BarsChart data={(st.monthly ?? []).map((m: any) => ({ label: m.month, value: m.spend }))} format={inr} highlightIndex={(st.monthly ?? []).length - 1} />
              </Card>
              <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
                <div style={{ padding: "18px 20px 10px" }}><PanelHead title="Spending by category" /></div>
                <Table>
                  <thead><tr><th>Category</th><th className="r">Transactions</th><th className="r">Share</th><th className="r">Amount</th></tr></thead>
                  <tbody>
                    {(st.categories ?? []).map((c: any) => (
                      <tr key={c.category}>
                        <td style={{ fontWeight: 500, fontSize: 12.5 }}>{c.category}</td>
                        <td className="r num muted">{c.count}</td>
                        <td className="r num muted">{c.pct}%</td>
                        <td className="r num"><strong>{inr(c.out)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card>
            </>
          ) : (
            <>
              <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
                <div style={{ padding: "18px 20px 10px" }}>
                  <PanelHead title="Major transactions" sub={`${(st.big_transactions ?? []).length} largest debits from ${st.transaction_count ?? "—"} analysed transactions`} />
                </div>
                <Table>
                  <thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="r">Amount</th></tr></thead>
                  <tbody>
                    {(st.big_transactions ?? []).map((t: any, i: number) => (
                      <tr key={`${t.date}-${i}`}>
                        <td className="muted num">{t.date}</td>
                        <td style={{ fontSize: 12.5 }}>{t.description}</td>
                        <td><Badge tone="neutral">{t.category}</Badge></td>
                        <td className="r num"><strong>{inr(t.amount)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card>
              <Card pad={false} style={{ overflow: "hidden", marginTop: 20 }}>
                <div style={{ padding: "18px 20px 10px" }}><PanelHead title="Recurring debits" /></div>
                <Table>
                  <thead><tr><th>Merchant / label</th><th>Type</th><th className="r">Count</th><th className="r">Typical amount</th></tr></thead>
                  <tbody>
                    {(st.recurring ?? []).map((r: any, i: number) => (
                      <tr key={`${r.label}-${i}`}>
                        <td style={{ fontWeight: 500, fontSize: 12.5 }}>{r.label}</td>
                        <td><Badge tone={r.kind === "emi" ? "amber" : "neutral"}>{r.kind}</Badge></td>
                        <td className="r num muted">{r.count}</td>
                        <td className="r num"><strong>{inr(r.amount)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card>
            </>
          )}
          <div style={{ marginTop: 20 }}>
            <InfoBanner>Spend figures come from your analysed {String(st.bank ?? "").toUpperCase()} statement ({st.period?.from} to {st.period?.to}). The ledger lists major transactions and recurring debits; category totals cover all {st.transaction_count ?? "—"} transactions.</InfoBanner>
          </div>
        </>
      )}
    </div>
  );
}
