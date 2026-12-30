import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "../icons";

type Variant = "primary" | "secondary" | "ghost" | "lime";
type Size = "sm" | "md" | "lg";

const base: React.CSSProperties = {
  position: "relative",
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
  fontWeight: 500, borderRadius: 8, border: "1px solid transparent",
  transition: "background .18s, border-color .18s, transform .18s",
  whiteSpace: "nowrap", userSelect: "none",
};

const variants: Record<Variant, React.CSSProperties> = {
  primary: { background: "var(--ink)", color: "var(--paper)" },
  secondary: { background: "var(--card)", color: "var(--ink)", borderColor: "var(--line-2)" },
  ghost: { background: "transparent", color: "var(--muted)" },
  lime: { background: "var(--lime)", color: "var(--ink)" },
};

const sizes: Record<Size, React.CSSProperties> = {
  sm: { height: 32, padding: "0 12px", fontSize: 12.5 },
  md: { height: 38, padding: "0 16px", fontSize: 13.5 },
  lg: { height: 44, padding: "0 20px", fontSize: 14 },
};

export function Button({
  variant = "primary", size = "md", icon, loading, onHover,
  style, children, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; size?: Size; icon?: ReactNode; loading?: boolean;
  onHover?: (hover: boolean) => void;
  style?: React.CSSProperties;
}) {
  const hoverBg: Record<Variant, string> = {
    primary: "#26291f", secondary: "var(--lime-tint)", ghost: "var(--lime-tint)", lime: "#b9d67e",
  };
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      style={{
        ...base, ...variants[variant], ...sizes[size],
        opacity: props.disabled || loading ? 0.55 : 1,
        cursor: props.disabled ? "not-allowed" : "pointer",
        ...style,
      }}
      onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--lime-soft)"; e.currentTarget.style.borderColor = "var(--ink)"; }}
      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7, opacity: loading ? 0 : 1 }} data-hover-bg={hoverBg[variant]}>
        {icon}
        {children}
      </span>
      {loading && (
        <span style={{
          position: "absolute", width: 15, height: 15, borderRadius: "50%",
          border: "2px solid currentColor", borderTopColor: "transparent",
          animation: "kwSpin .7s linear infinite", opacity: 0.8,
        }} />
      )}
      <style>{`@keyframes kwSpin{to{transform:rotate(360deg)}}`}</style>
    </button>
  );
}

export function IconButton({
  label, children, size = 34, bordered = true, onClick,
}: {
  label: string; children: ReactNode; size?: number; bordered?: boolean; onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        width: size, height: size, borderRadius: 8, flexShrink: 0,
        border: bordered ? "1px solid var(--line-2)" : "1px solid transparent",
        background: "var(--card)", color: "var(--muted)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        transition: "color .18s, border-color .18s, background .18s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = "var(--ink)"; e.currentTarget.style.borderColor = "var(--ink)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--muted)"; e.currentTarget.style.borderColor = bordered ? "var(--line-2)" : "transparent"; }}
    >
      {children}
    </button>
  );
}

export { Icon };
