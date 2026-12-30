import type { ReactNode } from "react";
import { Icon } from "../icons";

export function Card({
  children, pad = true, style, dark = false, soft = false,
}: { children: ReactNode; pad?: boolean; style?: React.CSSProperties; dark?: boolean; soft?: boolean }) {
  return (
    <section style={{
      background: dark ? "rgba(23,26,23,.92)" : soft ? "rgba(237,243,220,.82)" : "rgba(255,255,255,.74)",
      backdropFilter: dark ? "blur(14px)" : "blur(14px) saturate(1.5)",
      WebkitBackdropFilter: dark ? "blur(14px)" : "blur(14px) saturate(1.5)",
      color: dark ? "var(--paper)" : "var(--ink)",
      border: `1px solid ${dark ? "rgba(23,26,23,.9)" : soft ? "rgba(160,175,120,.35)" : "rgba(255,255,255,.65)"}`,
      borderRadius: 6,
      padding: pad ? 24 : 0,
      boxShadow: dark || soft ? "none" : "0 1px 2px rgba(23,26,23,.05), inset 0 1px 0 rgba(255,255,255,.7)",
      ...style,
    }}>
      {children}
    </section>
  );
}

export function PanelHead({
  title, sub, action, period,
}: { title: string; sub?: string; action?: ReactNode; period?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, marginBottom: 16, flexWrap: "wrap" }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, letterSpacing: "-0.01em" }}>{title}</div>
        {sub ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>{sub}</div> : null}
      </div>
      {action ??
        (period ? (
          <button type="button" style={{
            display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "var(--muted)",
            background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 7, padding: "5px 9px",
          }}>
            This period {Icon.chevronDown({ size: 12 })}
          </button>
        ) : null)}
    </div>
  );
}

export function ViewAll({ label = "View all", onClick }: { label?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "none",
        fontSize: 12, fontWeight: 500, color: "var(--muted)", padding: "2px 0",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = "var(--ink)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--muted)"; }}
    >
      {label} {Icon.arrowUpRight({ size: 12 })}
    </button>
  );
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 18, marginBottom: 28 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.022em", lineHeight: 1.25 }}>{title}</h1>
      </div>
      {actions ? <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>{actions}</div> : null}
    </div>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ fontSize: 12, color: "var(--faint)", display: "flex", gap: 6, alignItems: "center" }}>
      {items.map((item, i) => (
        <span key={i} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
          {i > 0 ? <span aria-hidden="true">/</span> : null}
          <span style={i === items.length - 1 ? { color: "var(--ink)", fontWeight: 500 } : undefined}>{item}</span>
        </span>
      ))}
    </nav>
  );
}
