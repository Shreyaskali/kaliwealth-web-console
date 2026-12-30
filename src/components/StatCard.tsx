import type { ReactNode } from "react";

/**
 * ERP KPI card — strictly two lines:
 *   line 1: label (single line)
 *   line 2: value + delta (single line, never wraps)
 * Pastel icon tile left. Value shrinks fluidly (clamp) instead of breaking.
 */
export type StatTint = "lime" | "paper" | "red" | "amber" | "slate";

const tintBg: Record<StatTint, string> = {
  lime: "var(--lime-soft)",
  paper: "var(--paper-2)",
  red: "var(--red-tint)",
  amber: "var(--amber-tint)",
  slate: "var(--slate-tint)",
};

export function StatCard({
  icon, label, value, unit, delta, deltaDir = "up", deltaLabel, sub, tint = "lime",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  deltaDir?: "up" | "down";
  deltaLabel?: string;
  sub?: string;
  tint?: StatTint;
}) {
  return (
    <div style={{
      background: "rgba(255,255,255,.74)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)",
      border: "1px solid rgba(255,255,255,.65)", borderRadius: 6,
      padding: "15px 17px", boxShadow: "0 1px 2px rgba(23,26,23,.05), inset 0 1px 0 rgba(255,255,255,.7)",
      display: "flex", gap: 12, alignItems: "center", minWidth: 0,
    }}>
      <span style={{
        width: 32, height: 32, borderRadius: 6, background: tintBg[tint], color: "var(--ink-2)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>{icon}</span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{
          fontSize: 11.5, color: "var(--muted)", fontWeight: 500, lineHeight: 1.3,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }} title={label}>{label}</div>
        <div style={{
          display: "flex", alignItems: "baseline", gap: 8, marginTop: 3, minWidth: 0,
          whiteSpace: "nowrap",
        }}>
          <span className="num" title={value} style={{
            fontSize: "clamp(14px, 1.3vw, 17px)", fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.25,
            flexShrink: 0, whiteSpace: "nowrap",
          }}>
            {value}
            {unit ? <span style={{ fontSize: 11.5, color: "var(--faint)", marginLeft: 5 }}>{unit}</span> : null}
          </span>
          {delta ? (
            <span style={{ fontSize: 11.5, flexShrink: 0, whiteSpace: "nowrap" }}>
              <span style={{ fontWeight: 500, color: "var(--ink-2)" }}>{deltaDir === "up" ? "↗" : "↘"} {delta}</span>
            </span>
          ) : sub ? (
            <span style={{ fontSize: 11.5, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 16 }}>
      {children}
    </div>
  );
}
