import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Icon } from "../icons";

const FIELD_LABEL: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: "var(--ink-2)" };

export function Field({
  label, hint, error, children,
}: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <span style={FIELD_LABEL}>{label}</span>
      {children}
      {error ? <span style={{ fontSize: 12, color: "var(--red)" }}>{error}</span> : hint ? <span style={{ fontSize: 12, color: "var(--faint)" }}>{hint}</span> : null}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  height: 38, padding: "0 12px", borderRadius: 8,
  border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--ink)",
  fontSize: 13.5, width: "100%", outline: "none",
  transition: "border-color .18s, box-shadow .18s",
};

function focusRing(e: React.FocusEvent<HTMLElement>) {
  e.currentTarget.style.borderColor = "var(--ink)";
  e.currentTarget.style.boxShadow = "0 0 0 3px var(--lime-soft)";
}
function blurRing(e: React.FocusEvent<HTMLElement>) {
  e.currentTarget.style.borderColor = "var(--line-2)";
  e.currentTarget.style.boxShadow = "none";
}

export function Input({ invalid, style, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      onFocus={focusRing}
      onBlur={blurRing}
      style={{ ...inputStyle, ...(invalid ? { borderColor: "var(--red)", background: "var(--red-tint)" } : {}), ...style }}
    />
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", style }: {
  value: string; onChange: (v: string) => void; placeholder?: string; style?: React.CSSProperties;
}) {
  return (
    <div style={{ position: "relative", ...style }}>
      <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--faint)", display: "flex" }}>
        {Icon.search({ size: 15 })}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        onFocus={focusRing}
        onBlur={blurRing}
        style={{ ...inputStyle, paddingLeft: 34 }}
      />
    </div>
  );
}

export function TopSearch({ value, onChange, onSubmit }: {
  value: string; onChange: (v: string) => void; onSubmit?: () => void;
}) {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}
      style={{ position: "relative", width: 280 }}
      role="search"
    >
      <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--faint)", display: "flex" }}>
        {Icon.search({ size: 14 })}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search…"
        aria-label="Search"
        style={{ ...inputStyle, height: 34, paddingLeft: 32, paddingRight: 44, fontSize: 13, background: "rgba(255,255,255,.55)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
        onFocus={focusRing}
        onBlur={blurRing}
      />
      <span className="kbd" style={{
        position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)",
        fontFamily: "var(--mono)", fontSize: 9.5, color: "var(--faint)",
        border: "1px solid var(--line-2)", borderRadius: 5, padding: "2px 5px", background: "var(--paper)",
      }}>⌘K</span>
    </form>
  );
}

export function Select({ style, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div style={{ position: "relative" }}>
      <select
        {...props}
        onFocus={focusRing}
        onBlur={blurRing}
        style={{ ...inputStyle, appearance: "none", paddingRight: 34, cursor: "pointer", ...style }}
      >
        {children}
      </select>
      <span style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", display: "flex", pointerEvents: "none" }}>
        {Icon.chevronDown({ size: 14 })}
      </span>
    </div>
  );
}

export function Textarea({ style, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      onFocus={focusRing}
      onBlur={blurRing}
      style={{
        ...inputStyle, height: "auto", minHeight: 84, padding: "10px 12px", resize: "vertical", lineHeight: 1.55, ...style,
      }}
    />
  );
}
