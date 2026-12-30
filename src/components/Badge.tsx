import type { ReactNode } from "react";
import { Icon } from "../icons";

export type Tone = "neutral" | "lime" | "ink" | "red" | "amber" | "slate" | "solid-lime";

const tones: Record<Tone, React.CSSProperties> = {
  neutral: { background: "var(--paper-2)", color: "var(--ink-2)", borderColor: "var(--line-2)" },
  lime: { background: "var(--lime-soft)", color: "var(--ink-2)", borderColor: "#d7e4b8" },
  ink: { background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" },
  red: { background: "var(--red-tint)", color: "var(--red)", borderColor: "#f0c9c2" },
  amber: { background: "var(--amber-tint)", color: "var(--amber-text)", borderColor: "#ecdcb4" },
  slate: { background: "var(--slate-tint)", color: "var(--slate-text)", borderColor: "#dbe2ea" },
  "solid-lime": { background: "var(--lime)", color: "var(--ink)", borderColor: "var(--lime)" },
};

/** Small status pill — soft tint, tiny icon, 10.5px. Never saturated blocks. */
export function Badge({ tone = "neutral", icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4, height: 21, padding: "0 8px",
      borderRadius: 6, border: "1px solid", fontSize: 11, fontWeight: 500, lineHeight: 1,
      whiteSpace: "nowrap", ...tones[tone],
    }}>
      {icon}
      {children}
    </span>
  );
}

/** Mapped investor statuses used across tables/cards. */
export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s.includes("complete") || s.includes("paid") || s.includes("approved") || s.includes("active") || s.includes("on track"))
    return <Badge tone="lime" icon={Icon.checkCircle({ size: 11 })}>{status}</Badge>;
  if (s.includes("sent") || s.includes("progress") || s.includes("pending") || s.includes("uploaded"))
    return <Badge tone="slate" icon={Icon.clock({ size: 11 })}>{status}</Badge>;
  if (s.includes("overdue") || s.includes("reject") || s.includes("risk") || s.includes("debt"))
    return <Badge tone="red" icon={Icon.alert({ size: 11 })}>{status}</Badge>;
  if (s.includes("partial") || s.includes("watch") || s.includes("draft"))
    return <Badge tone="amber">{status}</Badge>;
  return <Badge tone="neutral">{status}</Badge>;
}

export function Avatar({ name, size = 32, bg = "var(--lime)" }: { name: string; size?: number; bg?: string }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span style={{
      width: size, height: size, borderRadius: Math.round(size * 0.28), background: bg, color: "var(--ink)",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * 0.38), fontWeight: 500, flexShrink: 0,
    }}>{initials}</span>
  );
}
