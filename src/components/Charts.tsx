import { useId, useState } from "react";
import { smoothPath, smoothAreaPath } from "../lib/smooth";

export type SeriesPoint = { label: string; value: number };

/* ---------- shared modern chart primitives ---------- */

const uid = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, "");

/** Compact axis tick labels in ₹ terms, independent of the tooltip formatter. */
function tickLabel(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e7) return `₹${(v / 1e7).toFixed(1)} Cr`;
  if (a >= 1e5) return `₹${(v / 1e5).toFixed(1)} L`;
  if (a >= 1e3) return `₹${Math.round(v / 1e3)}k`;
  return `₹${Math.round(v)}`;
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

/** Keep floating tooltips inside the chart on both edges. */
function tooltipAlign(fraction: number): string {
  if (fraction < 0.18) return "translateX(0)";
  if (fraction > 0.82) return "translateX(-100%)";
  return "translateX(-50%)";
}

function Tooltip({ label, value, prev, format, leftPct }: {
  label: string; value: number; prev?: number; format: (v: number) => string; leftPct: number;
}) {
  const delta = prev != null && prev !== 0 ? ((value - prev) / Math.abs(prev)) * 100 : null;
  return (
    <div style={{
      position: "absolute", top: 0, left: `${leftPct}%`, transform: tooltipAlign(leftPct / 100),
      background: "rgba(255,255,255,.92)", backdropFilter: "blur(14px) saturate(1.5)", WebkitBackdropFilter: "blur(14px) saturate(1.5)",
      border: "1px solid rgba(255,255,255,.8)", borderRadius: 8,
      boxShadow: "var(--shadow-pop)", padding: "7px 11px", textAlign: "left", zIndex: 3,
      pointerEvents: "none", whiteSpace: "nowrap", minWidth: 92,
    }}>
      <div style={{ fontSize: 9.5, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--faint)", fontFamily: "var(--mono)" }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 2 }}>
        <span className="num" style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.02em" }}>{format(value)}</span>
        {delta != null && (
          <span className="num" style={{
            fontSize: 10.5, padding: "1px 5px", borderRadius: 5,
            background: delta >= 0 ? "var(--lime-soft)" : "var(--red-tint)",
            color: delta >= 0 ? "var(--ink-2)" : "var(--red)",
          }}>{delta >= 0 ? "+" : "−"}{Math.abs(delta).toFixed(1)}%</span>
        )}
      </div>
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
            stroke={i === 0 ? "rgba(23,26,23,.14)" : "rgba(23,26,23,.06)"} strokeDasharray={i === 0 ? undefined : "2 5"} />
          <text x={PADL - 10} y={y(t) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--faint)" fontFamily="var(--mono)">
            {tickLabel(t)}
          </text>
        </g>
      ))}
    </>
  );
}

/** Rounded vertical bars with hover column, axis ticks and a clamped tooltip. */
export function BarsChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const id = uid(useId());
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;

  const W = 720, H = 220, PADL = 56, PADR = 18, TOP = 38, BOT = 32;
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
    <div className="kw-chart-in" style={{ position: "relative", paddingTop: 6 }} onMouseLeave={() => setHover(null)}
      role="img" aria-label={`Bar chart, latest ${format(data[data.length - 1].value)}`}>
      <Tooltip label={data[active].label} value={data[active].value} prev={active > 0 ? data[active - 1].value : undefined}
        format={format} leftPct={leftPct} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`kw-bar-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ink-2)" />
            <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.86" />
          </linearGradient>
          <linearGradient id={`kw-bar-idle-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd0be" />
            <stop offset="100%" stopColor="#dfe2d6" />
          </linearGradient>
        </defs>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        {/* soft hover column */}
        <rect x={cx(active) - slot * 0.42} y={TOP - 8} width={slot * 0.84} height={baseline - TOP + 8}
          rx={6} fill="rgba(205,224,161,.16)" />
        {data.map((d, i) => {
          const h = Math.max(3, baseline - y(d.value));
          const isActive = i === active;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} style={{ cursor: "pointer" }}>
              <rect x={cx(i) - slot / 2} y={TOP - 8} width={slot} height={baseline - TOP + 8} fill="transparent" />
              <rect className="kw-bar-in" x={cx(i) - barW / 2} y={y(d.value)} width={barW} height={h}
                rx={Math.min(6, barW / 2)} fill={isActive ? `url(#kw-bar-${id})` : `url(#kw-bar-idle-${id})`}
                style={{ transformOrigin: `${cx(i)}px ${baseline}px`, transition: "opacity .18s var(--ease)" }} />
              {isActive && <circle cx={cx(i)} cy={y(d.value) - 7} r={3.5} fill="var(--lime-bright)" stroke="var(--ink)" strokeWidth="1.5" />}
            </g>
          );
        })}
        {data.map((d, i) => (
          <text key={i} x={cx(i)} y={H - 10} textAnchor="middle" fontSize="10"
            fill={i === active ? "var(--ink)" : "var(--faint)"} fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Smooth area line chart with rounded ticks, interactive crosshair and clamped tooltip. */
export function SmoothChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const id = uid(useId());
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;

  const W = 720, H = 232, PADL = 56, PADR = 18, TOP = 38, BOT = 32;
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
      role="img" aria-label={`Area chart, latest ${format(data[data.length - 1].value)}`}>
      <Tooltip label={data[active].label} value={data[active].value} prev={active > 0 ? data[active - 1].value : undefined}
        format={format} leftPct={leftPct} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0, bd = Infinity;
          pts.forEach((pt, i) => { const d = Math.abs(pt.x - mx); if (d < bd) { bd = d; best = i; } });
          setHover(best);
        }}>
        <defs>
          <linearGradient id={`kw-area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9cf86" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#cde0a1" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#cde0a1" stopOpacity="0" />
          </linearGradient>
          <filter id={`kw-glow-${id}`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        <line x1={a.x} x2={a.x} y1={TOP - 6} y2={baseline} stroke="rgba(23,26,23,.22)" strokeDasharray="3 4" />
        <path d={smoothAreaPath(pts, baseline)} fill={`url(#kw-area-${id})`} stroke="none" />
        <path className="kw-line-draw" pathLength={1} d={smoothPath(pts)} fill="none" stroke="var(--ink)"
          strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" filter={`url(#kw-glow-${id})`} />
        <circle cx={a.x} cy={a.y} r={9} fill="var(--lime)" opacity="0.35" />
        <circle cx={a.x} cy={a.y} r={4.5} fill="var(--lime-bright)" stroke="var(--ink)" strokeWidth="1.8" />
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 10} textAnchor="middle" fontSize="10"
            fill={i === active ? "var(--ink)" : "var(--faint)"} fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Projection line + dashed comparison band, with quiet axis and end labels. */
export function LineChart({
  data, format, annotations, compare,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  annotations?: { index: number; label: string }[];
  compare?: SeriesPoint[];
}) {
  const id = uid(useId());
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;
  const W = 640, H = 210, PADL = 56, PADR = 18, TOP = 28, BOT = 30;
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
  const last = data[data.length - 1];

  return (
    <div className="kw-chart-in" role="img" aria-label={`Projection chart, latest ${format(last.value)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`kw-line-area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cde0a1" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#cde0a1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <GridLines W={W} ticks={ticks} y={y} PADL={PADL} PADR={PADR} />
        {compare && compare.length > 1 && (
          <path className="kw-line-draw" pathLength={1} d={smoothAreaPath(compare.map((d, i) => ({ x: x(i), y: y(d.value) })), baseline)}
            fill={`url(#kw-line-area-${id})`} stroke="none" />
        )}
        <path d={smoothAreaPath(pts, baseline)} fill={`url(#kw-line-area-${id})`} stroke="none" />
        <path className="kw-line-draw" pathLength={1} d={smoothPath(pts)} fill="none" stroke="var(--ink)"
          strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {compare && compare.length > 1 && (
          <path d={smoothPath(compare.map((d, i) => ({ x: x(i), y: y(d.value) })))} fill="none" stroke="var(--ink-2)"
            strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" opacity="0.6" />
        )}
        <circle cx={x(data.length - 1)} cy={y(last.value)} r={8} fill="var(--lime)" opacity="0.35" />
        <circle cx={x(data.length - 1)} cy={y(last.value)} r={4} fill="var(--lime-bright)" stroke="var(--ink)" strokeWidth="1.6" />
        {(annotations ?? []).map((a) => (
          <g key={a.index}>
            <line x1={x(a.index)} x2={x(a.index)} y1={y(data[a.index].value)} y2={baseline} stroke="rgba(23,26,23,.22)" strokeDasharray="2 4" />
            <text x={x(a.index)} y={y(data[a.index].value) - 10} textAnchor="middle" fontSize="10" fill="var(--muted)">{a.label}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="var(--faint)" fontFamily="var(--mono)">
            {d.label.split(" ")[0]}
          </text>
        ))}
        <title>{`Latest ${format(last.value)}`}</title>
      </svg>
    </div>
  );
}

/** Modern segmented semicircular gauge with animated arc. */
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
            stroke={t.k / 24 <= clamped / 100 ? "rgba(23,26,23,.22)" : "var(--line-2)"}
            strokeWidth="1.3" strokeLinecap="round" />
        ))}
        <path d="M 12 102 A 88 88 0 0 1 188 102" fill="none" stroke="var(--paper-2)" strokeWidth="9" strokeLinecap="round" />
        <path d="M 12 102 A 88 88 0 0 1 188 102" fill="none" stroke="var(--ink)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * arc} ${arc}`} style={{ transition: "stroke-dasharray .6s var(--ease)" }} />
        <circle cx={100 + 88 * Math.cos(Math.PI - (clamped / 100) * Math.PI)}
          cy={102 - 88 * Math.sin(Math.PI - (clamped / 100) * Math.PI)} r="4"
          fill="var(--lime-bright)" stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      <div style={{ marginTop: -34 }}>
        <div className="num" style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{Math.round(clamped)}</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

/** Ring chart with centered total and a quiet legend with share bars. */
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
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--paper-2)" strokeWidth="14" />
          {items.map((it, i) => {
            const frac = it.value / total;
            const dash = frac * C;
            const offset = -acc * C;
            acc += frac;
            return (
              <circle key={it.label} cx="60" cy="60" r={R} fill="none"
                stroke={DONUT[i % DONUT.length]} strokeWidth="14"
                strokeDasharray={`${Math.max(0, dash - 2)} ${C - dash + 2}`}
                strokeDashoffset={offset} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray .5s var(--ease)" }} />
            );
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div className="num" style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.02em" }}>{formatValue ? formatValue(total) : String(items.length)}</div>
          <div style={{ fontSize: 10, color: "var(--faint)", fontFamily: "var(--mono)", letterSpacing: ".06em" }}>TOTAL</div>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((it, i) => (
          <div key={it.label}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12.5 }}>
              <span style={{ width: 8, height: 8, borderRadius: 3, background: DONUT[i % DONUT.length], flexShrink: 0 }} />
              <span style={{ flex: 1, color: "var(--ink-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
              {formatValue ? <span style={{ color: "var(--muted)" }} className="num">{formatValue(it.value)}</span> : null}
              <span className="mono num" style={{ fontSize: 11.5, color: "var(--muted)", minWidth: 42, textAlign: "right" }}>
                {((it.value / total) * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ height: 3, borderRadius: 99, background: "var(--paper-2)", marginTop: 5, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(it.value / total) * 100}%`, background: DONUT[i % DONUT.length], borderRadius: 99 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
