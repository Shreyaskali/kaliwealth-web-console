import type { ReactNode } from "react";

/**
 * Dense enterprise table (reference panels):
 * shaded header strip, hairline rows, tabular right-aligned numbers,
 * soft row hover. Compose with <Th>/<Td> or plain markup + classes below.
 */
export const tableCss = `
  .kw-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
  .kw-table th {
    font-size: 11px; font-weight: 550; color: var(--muted); text-align: left;
    padding: 8px 14px; background: #fbfaf6; border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  .kw-table th:first-child { border-radius: 8px 0 0 8px; }
  .kw-table th:last-child { border-radius: 0 8px 8px 0; }
  .kw-table td { padding: 11px 14px; border-bottom: 1px solid var(--line); vertical-align: middle; white-space: nowrap; }
  .kw-table tbody tr:last-child td { border-bottom: none; }
  .kw-table tbody tr { transition: background .15s; }
  .kw-table tbody tr:hover td { background: var(--lime-tint); }
  .kw-table .r { text-align: right; }
  .kw-table .muted { color: var(--muted); }
`;

export function Table({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ overflowX: "auto", ...style }}>
      <style>{tableCss}</style>
      <table className="kw-table">{children}</table>
    </div>
  );
}

/** Label/value definition rows (reference detail cards: Finance panel, client card). */
export function KvRows({ rows, tinted = false }: { rows: { label: string; value: ReactNode; tone?: "red" | "ink" }[]; tinted?: boolean }) {
  return (
    <div style={{
      background: tinted ? "#fbfaf6" : "transparent",
      borderRadius: 10, padding: tinted ? "14px 16px" : 0,
      display: "flex", flexDirection: "column", gap: 0,
    }}>
      {rows.map((r, i) => (
        <div key={r.label} style={{
          display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16,
          padding: "7px 0", borderBottom: i < rows.length - 1 ? "1px solid var(--line)" : "none",
          fontSize: 13,
        }}>
          <span style={{ color: "var(--muted)" }}>{r.label}</span>
          <span style={{ fontWeight: 500, color: r.tone === "red" ? "var(--red)" : "var(--ink)" }} className="num">{r.value}</span>
        </div>
      ))}
    </div>
  );
}
