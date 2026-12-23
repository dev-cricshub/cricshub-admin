"use client";

import { useState } from "react";

export interface Point { label: string; value: number }

/**
 * One-series column chart (brand blue, no legend). Hover a column for its value;
 * the table toggle shows the same numbers as text.
 */
export function BarChart({ data, format = (v) => String(v), height = 160, title }: {
  data: Point[]; format?: (v: number) => string; height?: number; title: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...data.map((d) => d.value));
  const peak = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);
  const W = 100 / Math.max(1, data.length);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-slate-500">{title} · top line {format(max)}</span>
        <button onClick={() => setTable((t) => !t)} className="text-xs font-medium text-brand-600 hover:underline">
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <table className="w-full text-sm">
          <tbody className="divide-y divide-slate-100">
            {data.map((d) => (
              <tr key={d.label}><td className="py-1.5 text-slate-500">{d.label}</td><td className="py-1.5 text-right tabular-nums text-slate-800">{format(d.value)}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative" style={{ height: height + 22 }} onMouseLeave={() => setHover(null)}>
          {/* recessive grid: baseline and the max line */}
          <div className="absolute inset-x-0 top-0 border-t border-dashed border-slate-200" />
          <div className="absolute inset-x-0 border-t border-slate-300" style={{ top: height }} />
          {data.map((d, i) => {
            const h = d.value <= 0 ? 0 : Math.max(2, (d.value / max) * height);
            return (
              <div key={d.label} className="absolute top-0 cursor-default" style={{ left: `${i * W}%`, width: `${W}%`, height: height + 22 }}
                onMouseEnter={() => setHover(i)}>
                <div className="absolute bottom-[22px] rounded-t-[4px] transition-colors"
                  style={{ left: "1px", right: "1px", marginInline: "auto", maxWidth: 22, height: h, background: hover === null || hover === i ? "#207BBE" : "#AFD3EF" }} />
                {(i === 0 || i === data.length - 1 || i === peak) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-slate-400">{d.label}</span>
                )}
              </div>
            );
          })}
          {hover !== null && (
            <div className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
              style={{ left: `${(hover + 0.5) * W}%`, top: Math.max(0, height - (data[hover].value / max) * height - 44) }}>
              <div className="text-slate-300">{data[hover].label}</div>
              <div className="font-semibold tabular-nums">{format(data[hover].value)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
