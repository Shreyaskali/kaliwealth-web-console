import type { ReactNode } from "react";
import { Icon } from "../icons";
import { Button } from "./Button";

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div style={{
      border: "1px dashed var(--line-2)", borderRadius: 12, padding: "36px 24px",
      textAlign: "center", background: "rgba(255,255,255,.55)",
    }}>
      <h3 style={{ fontSize: 14.5, fontWeight: 500, letterSpacing: "-0.01em" }}>{title}</h3>
      <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, maxWidth: "44ch", marginInline: "auto" }}>{body}</p>
      {action ? <div style={{ marginTop: 16 }}>{action}</div> : null}
    </div>
  );
}

export function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div style={{
      display: "flex", gap: 9, alignItems: "flex-start", background: "#f4f4f1",
      border: "1px solid var(--line)", borderRadius: 9, padding: "10px 13px",
      fontSize: 12.5, color: "var(--ink-2)",
    }}>
      <span style={{ display: "flex", color: "var(--muted)", marginTop: 1 }}>{Icon.info({ size: 14 })}</span>
      <span>{children}</span>
    </div>
  );
}

export function Skeleton({ width = "100%", height = 14, radius = 6 }: { width?: string | number; height?: number; radius?: number }) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: "linear-gradient(100deg, var(--paper-2) 40%, #f7f5ee 50%, var(--paper-2) 60%)",
      backgroundSize: "200% 100%", animation: "kwShimmer 1.4s infinite",
    }}>
      <style>{`@keyframes kwShimmer{to{background-position:-200% 0}}`}</style>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 0" }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%", margin: "0 auto",
        border: "2.5px solid var(--line-2)", borderTopColor: "var(--ink)",
        animation: "kwSpin .7s linear infinite",
      }}>
        <style>{`@keyframes kwSpin{to{transform:rotate(360deg)}}`}</style>
      </div>
      {label ? <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 14 }}>{label}</p> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={{
      border: "1px solid #f0c9c2", background: "var(--red-tint)", borderRadius: 12,
      padding: "28px 24px", textAlign: "center",
    }}>
      <div style={{ display: "flex", justifyContent: "center", color: "var(--red)" }}>{Icon.alert({ size: 22 })}</div>
      <h3 style={{ fontSize: 14.5, fontWeight: 500, marginTop: 10 }}>Couldn't load this</h3>
      <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 5 }}>{message}</p>
      {onRetry ? <div style={{ marginTop: 16 }}><Button onClick={onRetry}>Retry</Button></div> : null}
    </div>
  );
}
