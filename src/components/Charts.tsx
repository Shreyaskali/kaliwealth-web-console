import { useState } from "react";
import { smoothPath } from "../lib/smooth";

export type SeriesPoint = { label: string; value: number };

/* ---------- shared minimal chart primitives ---------- */

/** Short, unit-aware axis ticks without currency clutter (e.g. 46L, 50k). */
function tickLabel(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e7) return `${+(v / 1e7).toFixed(2)}Cr`;
  if (a >= 1e5) return `${+(v / 1e5).toFixed(1)}L`;
  if (a >= 1e3) return `${Math.round(v / 1e3)}k`;
  return `${Math.round(v)}`;
}

/** Human-friendly rounded axis ticks (1 / 2 / 5 × 10^n steps). */
function niceTicks(lo: number, hi: number, count = 4): number[] {
  const span = Math.max(hi - lo, 1);
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const start = Math.floor(lo / step) * step;
  const out: number[] = [];
  for (let v = start; v <= hi + step * 0.001 && out.length < 6; v += step) out.push(v);
  return out;
}

/** Keep the pill tooltip inside the chart on both edges. */
function tooltipAlign(fraction: number): string {
  if (fraction < 0.18) return "translateX(0)";
  if (fraction > 0.82) return "translateX(-100%)";
  return "translateX(-50%)";
}

function PillTooltip({ label, value, format, leftPct }: {
  label: string; value: number; format: (v: number) => string; leftPct: number;
}) {
  return (
    <div style={{
      position: "absolute", top: 0, left: `${leftPct}%`, transform: tooltipAlign(leftPct / 100),
      display: "inline-flex", alignItems: "center", gap: 8,
      background: "var(--ink)", color: "var(--paper)", borderRadius: 999,
      padding: "6px 12px", zIndex: 3, pointerEvents: "none", whiteSpace: "nowrap",
      fontSize: 12, fontWeight: 500, lineHeight: 1.2,
    }}>
      <span>{label}</span>
      <span style={{ width: 1, height: 12, background: "rgba(246,244,238,.35)" }} />
      <span className="num">{format(value)}</span>
    </div>
  );
}

function GridLines({ W, ticks, y, PADL, PADR }: {
  W: number; ticks: number[]; y: (v: number) => number; PADL: number; PADR: number;
}) {
  return (
    <>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={PADL} x2={W - PADR} y1={y(t)} y2={y(t)}
            stroke="rgba(23,26,23,.10)" strokeDasharray="1 5" />
          <text x={PADL - 12} y={y(t) + 3.5} textAnchor="end" fontSize="10.5"
            fill="var(--muted)" fontFamily="var(--mono)">{tickLabel(t)}</text>
        </g>
      ))}
    </>
  );
}

function RingMarker({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={7.5} fill="var(--ink)" />
      <circle cx={x} cy={y} r={3.2} fill="var(--card)" />
    </g>
  );
}

/** Flat rounded bars with dotted gridlines and a black pill tooltip. */
export function BarsChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;

  const W = 720, H = 220, PADL = 54, PADR = 18, TOP = 42, BOT = 32;
  const baseline = H - BOT;
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const ticks = niceTicks(0, maxVal * 1.08, 4);
  const top = Math.max(...ticks, maxVal);
  const y = (v: number) => baseline - (v / top) * (baseline - TOP);
  const active = Math.min(data.length - 1, Math.max(0, hover ?? highlightIndex ?? data.length - 1));
  const slot = (W - PADL - PADR) / data.length;
  const barW = Math.min(26, Math.max(8, slot * 0.46));
  const cx = (i: number) => PADL + slot * (i + 0.5);
  const leftPct = (cx(active) / W) * 100;

  return (
    <div className="kw-chart-in" style={{ position: "relative" }} onMouseLeave={() => setHover(null)}
      role="img" aria-label={`Bar chart, latest ${format(data[data.length - 1].value)}`}>
      <PillTooltip label={data[active].label} value={data[active].value} format={format} leftPct={leftPct} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        <line x1={cx(active)} x2={cx(active)} y1={TOP - 4} y2={baseline}
          stroke="rgba(23,26,23,.22)" strokeWidth="1" />
        {data.map((d, i) => {
          const h = Math.max(3, baseline - y(d.value));
          return (
            <g key={i} onMouseEnter={() => setHover(i)} style={{ cursor: "pointer" }}>
              <rect x={cx(i) - slot / 2} y={TOP - 6} width={slot} height={baseline - TOP + 6} fill="transparent" />
              <rect className="kw-bar-in" x={cx(i) - barW / 2} y={y(d.value)} width={barW} height={h}
                rx={Math.min(5, barW / 2)} fill={i === active ? "var(--ink)" : "#dfe2d6"}
                style={{ transformOrigin: `${cx(i)}px ${baseline}px` }} />
            </g>
          );
        })}
        {data.map((d, i) => (
          <text key={i} x={cx(i)} y={H - 10} textAnchor="middle" fontSize="10.5"
            fill={i === active ? "var(--ink)" : "var(--muted)"} fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Flat smooth line with dotted gridlines, thin crosshair and black ring marker. */
export function SmoothChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;

  const W = 720, H = 232, PADL = 54, PADR = 18, TOP = 42, BOT = 32;
  const baseline = H - BOT;
  const values = data.map((d) => d.value);
  const lo = Math.min(...values), hi = Math.max(...values);
  const pad = Math.max((hi - lo) * 0.18, Math.abs(hi) * 0.02, 1);
  const ticks = niceTicks(Math.max(0, lo - pad), hi + pad, 4);
  const yMin = ticks[0] ?? 0;
  const yMax = ticks[ticks.length - 1] ?? hi + pad;
  const x = (i: number) => PADL + (i / (data.length - 1)) * (W - PADL - PADR);
  const y = (v: number) => baseline - ((v - yMin) / (yMax - yMin || 1)) * (baseline - TOP);
  const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const active = Math.min(data.length - 1, Math.max(0, hover ?? highlightIndex ?? data.length - 1));
  const a = pts[active];
  const leftPct = (a.x / W) * 100;

  return (
    <div className="kw-chart-in" style={{ position: "relative" }} onMouseLeave={() => setHover(null)}
      role="img" aria-label={`Line chart, latest ${format(data[data.length - 1].value)}`}>
      <PillTooltip label={data[active].label} value={data[active].value} format={format} leftPct={leftPct} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0, bd = Infinity;
          pts.forEach((pt, i) => { const d = Math.abs(pt.x - mx); if (d < bd) { bd = d; best = i; } });
          setHover(best);
        }}>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        <line x1={a.x} x2={a.x} y1={TOP - 4} y2={baseline} stroke="rgba(23,26,23,.22)" strokeWidth="1" />
        <path className="kw-line-draw" pathLength={1} d={smoothPath(pts)} fill="none" stroke="var(--ink)"
          strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <RingMarker x={a.x} y={a.y} />
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 10} textAnchor="middle" fontSize="10.5"
            fill={i === active ? "var(--ink)" : "var(--muted)"} fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Flat projection line with an optional thin dashed comparison line. */
export function LineChart({
  data, format, annotations, compare,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  annotations?: { index: number; label: string }[];
  compare?: SeriesPoint[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;
  const W = 640, H = 210, PADL = 54, PADR = 18, TOP = 34, BOT = 30;
  const baseline = H - BOT;
  const all = [...data.map((d) => d.value), ...(compare ?? []).map((d) => d.value)];
  const lo = Math.min(...all), hi = Math.max(...all);
  const pad = (hi - lo) * 0.12 || 1;
  const ticks = niceTicks(Math.max(0, lo - pad), hi + pad, 4);
  const yMin = ticks[0] ?? 0;
  const yMax = ticks[ticks.length - 1] ?? hi + pad;
  const x = (i: number) => PADL + (i / (data.length - 1)) * (W - PADL - PADR);
  const y = (v: number) => baseline - ((v - yMin) / (yMax - yMin || 1)) * (baseline - TOP);
  const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const active = hover ?? data.length - 1;
  const last = data[data.length - 1];

  return (
    <div className="kw-chart-in" style={{ position: "relative" }} onMouseLeave={() => setHover(null)}
      role="img" aria-label={`Projection chart, latest ${format(last.value)}`}>
      <PillTooltip label={data[active].label} value={data[active].value} format={format} leftPct={(x(active) / W) * 100} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0, bd = Infinity;
          pts.forEach((pt, i) => { const d = Math.abs(pt.x - mx); if (d < bd) { bd = d; best = i; } });
          setHover(best);
        }}>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        <line x1={x(active)} x2={x(active)} y1={TOP - 4} y2={baseline} stroke="rgba(23,26,23,.22)" strokeWidth="1" />
        <path className="kw-line-draw" pathLength={1} d={smoothPath(pts)} fill="none" stroke="var(--ink)"
          strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        {compare && compare.length > 1 && (
          <path d={smoothPath(compare.map((d, i) => ({ x: x(i), y: y(d.value) })))} fill="none" stroke="var(--ink-2)"
            strokeWidth="1.4" strokeDasharray="5 5" strokeLinecap="round" opacity="0.55" />
        )}
        <RingMarker x={x(active)} y={y(data[active].value)} />
        {(annotations ?? []).map((a) => (
          <g key={a.index}>
            <line x1={x(a.index)} x2={x(a.index)} y1={y(data[a.index].value)} y2={baseline} stroke="rgba(23,26,23,.22)" strokeDasharray="2 4" />
            <text x={x(a.index)} y={y(data[a.index].value) - 10} textAnchor="middle" fontSize="10" fill="var(--muted)">{a.label}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10"
            fill={i === active ? "var(--ink)" : "var(--muted)"} fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Quiet semicircular gauge. */
export function Gauge({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  const ticks = Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI - (i / 24) * Math.PI;
    return {
      x1: 100 + 82 * Math.cos(a), y1: 102 - 82 * Math.sin(a),
      x2: 100 + 93 * Math.cos(a), y2: 102 - 93 * Math.sin(a), k: i,
    };
  });
  const arc = Math.PI * 88;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width="200" height="114" viewBox="0 0 200 114" role="img" aria-label={`${label} gauge ${Math.round(clamped)}`}>
        {ticks.map((t) => (
          <line key={t.k} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.k / 24 <= clamped / 100 ? "rgba(23,26,23,.20)" : "var(--line-2)"}
            strokeWidth="1.2" strokeLinecap="round" />
        ))}
        <path d="M 12 102 A 88 88 0 0 1 188 102" fill="none" stroke="var(--paper-2)" strokeWidth="7" strokeLinecap="round" />
        <path d="M 12 102 A 88 88 0 0 1 188 102" fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * arc} ${arc}`} style={{ transition: "stroke-dasharray .6s var(--ease)" }} />
      </svg>
      <div style={{ marginTop: -34 }}>
        <div className="num" style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{Math.round(clamped)}</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

/** Flat ring chart with centered total and quiet legend. */
const DONUT = ["#171a17", "#b9cf86", "#9a9d92", "#7c8272", "#d9dec9", "#475569"];

export function DonutChart({
  items, formatValue,
}: {
  items: { label: string; value: number }[];
  formatValue?: (v: number) => string;
}) {
  if (!items.length) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>No allocation data yet.</p>;
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const R = 44, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="kw-chart-in" style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <svg width="138" height="138" viewBox="0 0 120 120" role="img" aria-label="Allocation donut chart">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--paper-2)" strokeWidth="13" />
          {items.map((it, i) => {
            const frac = it.value / total;
            const dash = frac * C;
            const offset = -acc * C;
            acc += frac;
            return (
              <circle key={it.label} cx="60" cy="60" r={R} fill="none"
                stroke={DONUT[i % DONUT.length]} strokeWidth="13"
                strokeDasharray={`${Math.max(0, dash - 2)} ${C - dash + 2}`}
                strokeDashoffset={offset} transform="rotate(-90 60 60)" />
            );
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div className="num" style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.02em" }}>{formatValue ? formatValue(total) : String(items.length)}</div>
          <div style={{ fontSize: 10, color: "var(--faint)", fontFamily: "var(--mono)", letterSpacing: ".06em" }}>TOTAL</div>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 11 }}>
        {items.map((it, i) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12.5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: DONUT[i % DONUT.length], flexShrink: 0 }} />
            <span style={{ flex: 1, color: "var(--ink-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
            {formatValue ? <span style={{ color: "var(--muted)" }} className="num">{formatValue(it.value)}</span> : null}
            <span className="mono num" style={{ fontSize: 11.5, color: "var(--muted)", minWidth: 42, textAlign: "right" }}>
              {((it.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
