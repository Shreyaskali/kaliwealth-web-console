import { useState, type ReactNode } from "react";
import { Icon } from "../icons";

/** Segmented control — light track, white active segment (ERP/mobile pattern). */
export function Segmented<T extends string>({
  value, onChange, options, size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { key: T; label: string }[];
  size?: "sm" | "md";
}) {
  return (
    <div style={{
      display: "inline-flex", gap: 2, padding: 3, borderRadius: 9,
      background: "var(--paper-2)", border: "1px solid var(--line)",
    }} role="tablist">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.key)}
            style={{
              height: size === "sm" ? 28 : 32, padding: "0 14px", borderRadius: 7, border: "none",
              background: active ? "var(--card)" : "transparent",
              boxShadow: active ? "0 1px 3px rgba(23,26,23,.12)" : "none",
              color: active ? "var(--ink)" : "var(--muted)",
              fontSize: size === "sm" ? 12 : 13, fontWeight: active ? 500 : 500,
              transition: "background .18s, color .18s",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Tabs — underline style for in-page navigation. */
export function Tabs<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: { key: T; label: string; count?: number }[] }) {
  return (
    <div style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--line)" }} role="tablist">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.key)}
            style={{
              height: 36, padding: "0 12px", background: "none", border: "none",
              borderBottom: active ? "2px solid var(--ink)" : "2px solid transparent",
              marginBottom: -1, color: active ? "var(--ink)" : "var(--muted)",
              fontSize: 13.5, fontWeight: active ? 500 : 500,
              display: "inline-flex", alignItems: "center", gap: 7,
            }}
          >
            {o.label}
            {o.count != null ? (
              <span style={{
                fontFamily: "var(--mono)", fontSize: 10, padding: "1px 6px", borderRadius: 99,
                background: active ? "var(--lime-soft)" : "var(--paper-2)", color: "var(--ink-2)",
              }}>{o.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? "Toggle"}
      onClick={() => onChange(!checked)}
      style={{
        width: 40, height: 23, borderRadius: 999, border: "1px solid var(--line-2)", padding: 2,
        background: checked ? "var(--lime)" : "var(--paper-2)",
        display: "inline-flex", alignItems: "center", justifyContent: checked ? "flex-end" : "flex-start",
        transition: "background .2s, justify-content .2s", flexShrink: 0,
      }}
    >
      <span style={{
        width: 17, height: 17, borderRadius: "50%", background: checked ? "var(--ink)" : "var(--card)",
        boxShadow: "0 1px 3px rgba(23,26,23,.25)", transition: "background .2s",
        display: "flex", alignItems: "center", justifyContent: "center", color: "var(--lime)",
      }}>
        {checked ? Icon.check({ size: 10 }) : null}
      </span>
    </button>
  );
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label ?? "Checkbox"}
      onClick={() => onChange(!checked)}
      style={{
        width: 18, height: 18, borderRadius: 5, flexShrink: 0,
        border: `1px solid ${checked ? "var(--ink)" : "var(--line-2)"}`,
        background: checked ? "var(--ink)" : "var(--card)", color: "var(--paper)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {checked ? Icon.check({ size: 11 }) : null}
    </button>
  );
}

export function Progress({ value, height = 6 }: { value: number; height?: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div style={{ height, borderRadius: 999, background: "var(--paper-2)", overflow: "hidden" }} role="progressbar" aria-valuenow={Math.round(clamped)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ height: "100%", width: `${clamped}%`, borderRadius: 999, background: "var(--ink)", transition: "width .6s cubic-bezier(.22,1,.36,1)" }} />
    </div>
  );
}

/** Row dropdown menu (••• actions pattern from the reference mobile screens). */
export function DropdownMenu({ items, width = 170 }: { items: { icon: ReactNode; label: string; danger?: boolean; onClick?: () => void }[]; width?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{ border: "none", background: "none", color: "var(--muted)", display: "flex", padding: 4, borderRadius: 6 }}
      >
        {Icon.dots({ size: 18 })}
      </button>
      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />
          <div
            role="menu"
            style={{
              position: "absolute", right: 0, top: "calc(100% + 6px)", width, zIndex: 41,
              background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10,
              boxShadow: "var(--shadow-pop)", padding: 5,
            }}
          >
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                onClick={() => { it.onClick?.(); setOpen(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left",
                  padding: "8px 10px", borderRadius: 7, border: "none", background: "none",
                  fontSize: 13, fontWeight: 500, color: it.danger ? "var(--red)" : "var(--ink-2)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--lime-tint)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
              >
                <span style={{ display: "flex", color: it.danger ? "var(--red)" : "var(--muted)" }}>{it.icon}</span>
                {it.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Range slider (what-if controls) — thin track, ink thumb. */
export function Slider({
  value, min, max, step = 1, onChange, label, format,
}: {
  value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; label: string; format?: (v: number) => string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 180 }}>
      <span style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
        <span style={{ color: "var(--muted)", fontWeight: 500 }}>{label}</span>
        <span className="num" style={{ fontWeight: 500 }}>{format ? format(value) : value}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "var(--ink)", height: 20, cursor: "pointer" }}
      />
    </label>
  );
}
