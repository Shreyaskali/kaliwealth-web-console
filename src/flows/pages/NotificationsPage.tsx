import { useEffect, useState } from "react";
import { Badge, Button, Card, Icon, PanelHead, PageHeader, StatusBadge } from "../../components";
import { fetchNotifications, type Notice } from "../../lib/api";

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export default function NotificationsPage({ go }: { go: (p: string) => void }) {
  const [items, setItems] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetchNotifications()
      .then((rows) => { if (alive) setItems(rows); })
      .catch(() => undefined)
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader title="Notifications" actions={<Badge tone="lime">{items.length} updates</Badge>} />
      {loading ? (
        <p style={{ fontSize: 13, color: "var(--muted)" }}>Loading…</p>
      ) : items.length === 0 ? (
        <Card><p style={{ fontSize: 13.5, color: "var(--muted)" }}>Nothing new right now. We'll tell you when a SIP debits, an order needs your 2FA, or a plan review is due.</p></Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((n) => (
            <Card key={n.id} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <span style={{
                width: 34, height: 34, borderRadius: 6, flexShrink: 0,
                background: n.level === "warn" ? "var(--amber-tint)" : "var(--lime-soft)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {n.level === "warn" ? Icon.alert({ size: 16 }) : Icon.checkCircle({ size: 16 })}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500 }}>{n.title}</span>
                  <span style={{ fontSize: 11.5, color: "var(--faint)" }}>{timeAgo(n.created_at)}</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6, marginTop: 4 }}>{n.body}</p>
                <div style={{ display: "flex", gap: 9, alignItems: "center", marginTop: 10 }}>
                  <StatusBadge status={n.status} />
                  {n.target ? (
                    <Button variant="ghost" size="sm" onClick={() => go(n.target!)}>Open ↗</Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
