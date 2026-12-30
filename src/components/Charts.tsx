import { useState } from "react";
import { smoothPath, smoothAreaPath } from "../lib/smooth";

export type SeriesPoint = { label: string; value: number };

/**
 * Thin-bar dynamics chart (reference "Sales Dynamics"):
 * hairline-thin bars, quiet y-axis, one highlighted point with a
 * floating tooltip card + vertical guide line.
 */
export function BarsChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;
  const max = Math.max(...data.map((d) => d.value), 1);
  const active = Math.min(data.length - 1, Math.max(0, hover ?? highlightIndex ?? data.length - 1));

  return (
    <div style={{ position: "relative", paddingTop: 30 }} role="img" aria-label={`Bar chart, latest ${format(data[data.length - 1].value)}`}>
      {/* tooltip */}
      <div style={{
        position: "absolute", top: 0, left: `calc(${(active / Math.max(1, data.length - 1)) * 100}% )`,
        transform: "translateX(-50%)", background: "var(--card)", border: "1px solid var(--line-2)",
        borderRadius: 8, boxShadow: "var(--shadow-pop)", padding: "6px 10px", textAlign: "center", zIndex: 2,
        pointerEvents: "none", whiteSpace: "nowrap",
      }}>
        <div style={{ fontSize: 10, color: "var(--faint)", fontFamily: "var(--mono)" }}>{data[active].label}</div>
        <div style={{ fontSize: 12.5, fontWeight: 500 }} className="num">{format(data[active].value)}</div>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 130, borderBottom: "1px solid var(--line)", position: "relative" }}
        onMouseLeave={() => setHover(null)}>
        {/* guide line at active point */}
        <div style={{
          position: "absolute", top: 0, bottom: 0, width: 1, background: "var(--ink-2)", opacity: 0.55,
          left: `calc(${(active / Math.max(1, data.length - 1)) * 100}% )`, transform: "translateX(-50%)",
          pointerEvents: "none",
        }} />
        {data.map((d, i) => (
          <div
            key={i}
            title={`${d.label} · ${format(d.value)}`}
            onMouseEnter={() => setHover(i)}
            style={{
              flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center", height: "100%",
              cursor: "pointer", position: "relative",
            }}
          >
            <div style={{
              width: "46%", maxWidth: 5, minWidth: 2,
              height: `${Math.max(4, (d.value / max) * 100)}%`,
              background: i === active ? "var(--ink)" : "#cfd3c4",
              borderRadius: "2px 2px 0 0",
              transition: "background .15s",
            }} />
            {i === active && (
              <span style={{
                position: "absolute", bottom: `${(d.value / max) * 100}%`, left: "50%", transform: "translate(-50%, 50%)",
                width: 7, height: 7, borderRadius: "50%", background: "var(--lime-bright)", border: "2px solid var(--ink)",
              }} />
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 3, paddingTop: 8 }}>
        {data.map((d, i) => (
          <span key={i} style={{
            flex: 1, textAlign: "center", fontSize: 10, fontFamily: "var(--mono)",
            color: i === active ? "var(--ink)" : "var(--faint)",
          }}>{d.label.split(" ")[0]}</span>
        ))}
      </div>
    </div>
  );
}

/** Soft line chart with gradient fill (reference "Result" card). */
export function LineChart({
  data, format, annotations, compare,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  annotations?: { index: number; label: string }[];
  compare?: SeriesPoint[];
}) {
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;
  const W = 640, H = 190, PADX = 10, TOP = 18, BOT = 26;
  const max = Math.max(...data.map((d) => d.value), ...(compare ?? []).map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value), ...(compare ?? []).map((d) => d.value), 0);
  const span = max - min || 1;
  const x = (i: number) => PADX + (i / (data.length - 1)) * (W - PADX * 2);
  const y = (v: number) => TOP + (1 - (v - min) / span) * (H - TOP - BOT);
  const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const path = smoothPath(pts);
  const area = smoothAreaPath(pts, H - BOT);
  const last = data[data.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Line chart, latest ${format(last.value)}`}>
      <defs>
        <linearGradient id="kw-line-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cde0a1" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#cde0a1" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0.33, 0.66].map((f) => (
        <line key={f} x1={PADX} x2={W - PADX} y1={H * f} y2={H * f} stroke="rgba(23,26,23,.07)" strokeDasharray="3 5" />
      ))}
      <path d={area} fill="url(#kw-line-fill)" />
      <path d={path} fill="none" stroke="var(--ink-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {compare && compare.length > 1 && (
        <path d={smoothPath(compare.map((d, i) => ({ x: x(i), y: y(d.value) })))} fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeDasharray="5 4" strokeLinecap="round" opacity={0.75} />
      )}
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.value)} r={i === data.length - 1 ? 4 : 2.6}
          fill={i === data.length - 1 ? "var(--lime-bright)" : "var(--card)"} stroke="var(--ink-2)" strokeWidth="1.6" />
      ))}
      {(annotations ?? []).map((a) => (
        <g key={a.index}>
          <line x1={x(a.index)} x2={x(a.index)} y1={y(data[a.index].value)} y2={H - BOT + 4} stroke="rgba(23,26,23,.25)" strokeDasharray="2 3" />
          <text x={x(a.index)} y={y(data[a.index].value) - 10} textAnchor="middle" fontSize="10.5" fill="var(--muted)">{a.label}</text>
        </g>
      ))}
      {data.map((d, i) => (
        <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--faint)" fontFamily="var(--mono)">
          {d.label.split(" ")[0]}
        </text>
      ))}
      <title>{`Latest ${format(last.value)}`}</title>
    </svg>
  );
}

/** Semicircular gauge (app analysis screens: discipline / wellbeing / performance). */
export function Gauge({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI - (i / 12) * Math.PI;
    return {
      x1: 100 + 84 * Math.cos(a), y1: 102 - 84 * Math.sin(a),
      x2: 100 + 95 * Math.cos(a), y2: 102 - 95 * Math.sin(a), k: i,
    };
  });
  const arc = Math.PI * 95;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width="200" height="114" viewBox="0 0 200 114" role="img" aria-label={`${label} gauge ${Math.round(clamped)}`}>
        {ticks.map((t) => (
          <line key={t.k} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="var(--line-2)" strokeWidth="1.6" strokeLinecap="round" />
        ))}
        <path d="M 5 102 A 95 95 0 0 1 195 102" fill="none" stroke="var(--paper-2)" strokeWidth="13" strokeLinecap="round" />
        <path d="M 5 102 A 95 95 0 0 1 195 102" fill="none" stroke="var(--ink)" strokeWidth="13" strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * arc} ${arc}`} />
      </svg>
      <div style={{ marginTop: -34 }}>
        <div className="num" style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{Math.round(clamped)}</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>{label}</div>
      </div>
    </div>
  );
}

/** Donut with right-aligned mono legend (reference "by category" panel). */
const DONUT = ["#171a17", "#cde0a1", "#9a9d92", "#7c8272", "#d9dec9", "#475569"];

export function DonutChart({
  items, formatValue,
}: {
  items: { label: string; value: number }[];
  formatValue?: (v: number) => string;
}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const R = 40, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap" }}>
      <svg width="124" height="124" viewBox="0 0 112 112" role="img" aria-label="Donut chart" style={{ flexShrink: 0 }}>
        <circle cx="56" cy="56" r={R} fill="none" stroke="#efebe0" strokeWidth="14" />
        {items.map((it, i) => {
          const frac = it.value / total;
          const dash = frac * C;
          const offset = -acc * C;
          acc += frac;
          return (
            <circle key={it.label} cx="56" cy="56" r={R} fill="none"
              stroke={DONUT[i % DONUT.length]} strokeWidth="14"
              strokeDasharray={`${Math.max(0, dash - 1.5)} ${C - dash + 1.5}`}
              strokeDashoffset={offset} transform="rotate(-90 56 56)" />
          );
        })}
      </svg>
      <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 9 }}>
        {items.map((it, i) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12.5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 3, background: DONUT[i % DONUT.length], flexShrink: 0 }} />
            <span style={{ flex: 1, color: "var(--ink-2)" }}>{it.label}</span>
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

/**
 * Smooth area chart (sine-spline): Foliyo-style growth curve with a
 * moving highlight point + tooltip tooltip card. Replaces thin bars
 * for time-series values (portfolio dynamics, SIP totals).
 */
export function SmoothChart({
  data, format, highlightIndex,
}: {
  data: SeriesPoint[];
  format: (v: number) => string;
  highlightIndex?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  if (data.length < 2) return <p style={{ fontSize: 12.5, color: "var(--muted)" }}>Not enough data yet.</p>;
  const W = 720, H = 220, PADX = 12, TOP = 34, BOT = 28;
  const values = data.map((d) => d.value);
  const max = Math.max(...values), min = Math.min(...values);
  const span = max - min || 1;
  const x = (i: number) => PADX + (i / (data.length - 1)) * (W - PADX * 2);
  const y = (v: number) => TOP + (1 - (v - min) / span) * (H - TOP - BOT);
  const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const active = Math.min(data.length - 1, Math.max(0, hover ?? highlightIndex ?? data.length - 1));
  const a = pts[active];

  return (
    <div style={{ position: "relative" }} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Smooth chart, latest ${format(data[data.length - 1].value)}`}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0, bd = Infinity;
          pts.forEach((pt, i) => { const d = Math.abs(pt.x - mx); if (d < bd) { bd = d; best = i; } });
          setHover(best);
        }}>
        <defs>
          <linearGradient id="kw-smooth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cde0a1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#cde0a1" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        {[0.33, 0.66].map((f) => (
          <line key={f} x1={PADX} x2={W - PADX} y1={H * f} y2={H * f} stroke="rgba(23,26,23,.07)" strokeDasharray="3 5" />
        ))}
        <line x1={a.x} x2={a.x} y1={a.y} y2={H - BOT} stroke="rgba(23,26,23,.35)" strokeDasharray="2 3" />
        <path d={smoothAreaPath(pts, H - BOT)} fill="url(#kw-smooth-fill)" stroke="none" />
        <path d={smoothPath(pts)} fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
        {pts.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r={i === active ? 4.5 : 2.4}
            fill={i === active ? "var(--lime-bright)" : "var(--card)"} stroke="var(--ink)" strokeWidth="1.6" />
        ))}
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5"
            fill={i === active ? "var(--ink)" : "var(--faint)"} fontFamily="var(--mono)" fontWeight={i === active ? 500 : 400}>
            {d.label.split(" ")[0]}
          </text>
        ))}
        <title>{`Latest ${format(data[data.length - 1].value)}`}</title>
      </svg>
      <div style={{
        position: "absolute", top: 0, left: `${(a.x / W) * 100}%`, transform: "translateX(-50%)",
        background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 8,
        boxShadow: "var(--shadow-pop)", padding: "6px 10px", textAlign: "center", pointerEvents: "none", whiteSpace: "nowrap",
      }}>
        <div style={{ fontSize: 10, color: "var(--faint)", fontFamily: "var(--mono)" }}>{data[active].label}</div>
        <div style={{ fontSize: 12.5, fontWeight: 500 }} className="num">{format(data[active].value)}</div>
      </div>
    </div>
  );
}
