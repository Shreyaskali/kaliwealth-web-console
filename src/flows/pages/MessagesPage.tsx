import { useEffect, useState } from "react";
import {
  Badge, Button, Card, Field, Icon, Input, PanelHead, PageHeader, Textarea,
} from "../../components";
import { StatusBadge } from "../../components/Badge";
import { fetchMessages, sendMessage, type WebMessage } from "../../lib/api";

type Msg = { from: "you" | "desk"; date: string; body: React.ReactNode; attachment?: string };

const SEED: Msg[] = [
  {
    from: "you",
    date: "Sun 22 Nov, 10:15 AM",
    body: "Hi team, my mid-cap holdings have lagged the plan return path this year. Should I rebalance now, and what would the LTCG tax impact be?",
  },
  {
    from: "desk",
    date: "Mon 23 Nov, 3:40 PM",
    body: "Hi Aarav, good question. Because these units are past 12 months, the gains qualify as LTCG and the annual ₹1.25L exemption can absorb most of the rebalance. We would phase the shift across two financial years so tax does not reduce the return you are aiming for. Nothing moves until you review and approve the plan.",
    attachment: "portfolio-review-nov.pdf · 139 KB",
  },
];

function fromApi(m: WebMessage): Msg {
  return {
    from: m.direction === "in" ? "desk" : "you",
    date: new Date(m.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }),
    body: m.topic && m.channel === "email" ? `${m.topic} — ${m.body}` : m.body,
    attachment: m.attachment_name ?? undefined,
  };
}

export default function MessagesPage() {
  const [thread, setThread] = useState<Msg[]>(SEED);

  useEffect(() => {
    fetchMessages()
      .then((rows) => { if (rows.length) setThread(rows.map(fromApi)); })
      .catch(() => undefined);
  }, []);
  const [aiText, setAiText] = useState("");
  const [topic, setTopic] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sentEmail, setSentEmail] = useState(false);

  async function askAi() {
    const q = aiText.trim();
    if (!q) return;
    setAiText("");
    try {
      const row = await sendMessage({ channel: "ai", body: q });
      setThread((prev) => [
        ...prev,
        fromApi(row),
        {
          from: "desk",
          date: "Today",
          body: "Thanks — I've added this to your plan thread. The KaliWealth team will answer with your numbers (tax, timing and fund choice) before anything moves. For instant answers, your plan pages already show the workings.",
        },
      ]);
    } catch {
      setThread((prev) => [...prev, { from: "you", date: "Today", body: q }]);
    }
  }

  async function sendEmail() {
    const body = emailBody.trim();
    if (!body) return;
    setEmailBody(""); setTopic(""); setSentEmail(true);
    try {
      const row = await sendMessage({ channel: "email", topic: topic.trim() || undefined, body });
      setThread((prev) => [...prev, fromApi(row)]);
    } catch {
      setThread((prev) => [...prev, { from: "you", date: "Today", body: `${topic ? `${topic} — ` : ""}${body}` }]);
    }
  }

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader title="Messages" />
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Card style={{ position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -70, right: -70, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(205,224,161,.5), transparent 68%)", pointerEvents: "none" }} />
          <div style={{ position: "relative" }}>
            <PanelHead title="Ask Fia, KaliWealth's AI" />
            <Textarea value={aiText} onChange={(e) => setAiText(e.target.value)} placeholder="Ask about your portfolio, taxes, or your plan…" style={{ minHeight: 64 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <span style={{ fontSize: 12, color: "var(--faint)" }}>Answers with your plan's numbers · reviewed behaviour rules apply</span>
              <span style={{ display: "flex", gap: 8 }}>
                <Button variant="secondary" size="sm" onClick={() => { if (aiText.trim()) { navigator.clipboard?.writeText(aiText).catch(() => undefined); } }}>Copy question</Button>
                <Button size="sm" icon={Icon.repeat({ size: 14 })} disabled={!aiText.trim()} onClick={() => void askAi()}>Ask</Button>
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <PanelHead title="Email the KaliWealth team" action={<Badge tone="neutral">Answered</Badge>} />
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <Field label="Topic">
              <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Rebalancing my mid-cap holdings" />
            </Field>
            <Field label="Message">
              <Textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Write your question…" style={{ minHeight: 90 }} />
            </Field>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "var(--faint)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ display: "flex" }}>{Icon.file({ size: 13 })}</span> Attach files
              </span>
              <Button size="sm" disabled={!emailBody.trim()} onClick={sendEmail}>{sentEmail ? "Sent — add another" : "Send email"}</Button>
            </div>
          </div>
        </Card>

        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.015em", marginBottom: 14 }}>Conversation</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {thread.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{
                  width: 34, height: 34, borderRadius: 6, flexShrink: 0,
                  background: m.from === "you" ? "var(--paper-2)" : "var(--lime-soft)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500,
                }}>{m.from === "you" ? "A" : "K"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", gap: 9, alignItems: "baseline", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{m.from === "you" ? "You" : "KaliWealth team"}</span>
                    <span style={{ fontSize: 11.5, color: "var(--faint)" }}>{m.date}</span>
                    {m.from === "desk" ? <StatusBadge status="Completed" /> : null}
                  </div>
                  <p style={{ fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.65, marginTop: 5 }}>{m.body}</p>
                  {m.attachment ? (
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 7, marginTop: 10,
                      border: "1px solid var(--line-2)", borderRadius: 8, padding: "7px 12px",
                      fontSize: 12.5, background: "var(--card)",
                    }}>
                      <span style={{ display: "flex", color: "var(--muted)" }}>{Icon.file({ size: 14 })}</span>
                      {m.attachment}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
