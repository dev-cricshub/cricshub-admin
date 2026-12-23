"use client";

import { RotateCcw, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, ErrorBox, Loading, PageHeader, Table, Td } from "@/components/ui";
import { panel } from "@/lib/api";
import { rupees } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

interface Price {
  id: string; name: string; kind: "BUNDLE" | "TEMPLATE" | "PLAN" | "FEE"; price: number; originalPrice: number;
  defaultPrice: number; defaultOriginalPrice: number; changed: boolean;
}
type Draft = Record<string, { price: string; originalPrice: string }>;

const GROUPS: { kind: Price["kind"]; title: string; note: string }[] = [
  { kind: "BUNDLE", title: "Overlay bundles", note: "Per match." },
  { kind: "TEMPLATE", title: "Add-on overlays", note: "Per match." },
  { kind: "PLAN", title: "Subscriptions", note: "Monthly and 6-month plans." },
  { kind: "FEE", title: "Fees", note: "Charged to organisers when they create an auction." },
];

const toDraft = (list: Price[]): Draft =>
  Object.fromEntries(list.map((p) => [p.id, { price: String(p.price), originalPrice: String(p.originalPrice) }]));

export default function PricesPage() {
  const { data, error, loading, reload, setData } = useLoad(() => panel.get<Price[]>("/prices"));
  const [draft, setDraft] = useState<Draft>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { if (data) setDraft(toDraft(data)); }, [data]);

  const dirty = useMemo(() => (data ?? []).filter((p) => draft[p.id] &&
    (Number(draft[p.id].price) !== p.price || Number(draft[p.id].originalPrice) !== p.originalPrice)), [data, draft]);

  const problem = (id: string) => {
    const d = draft[id];
    if (!d) return "";
    const p = Number(d.price), o = Number(d.originalPrice);
    if (d.price === "" || !Number.isInteger(p) || p < 0) return "Price must be a whole number.";
    if (d.originalPrice !== "" && (!Number.isInteger(o) || o < 0)) return "Must be a whole number.";
    if (o > 0 && o < p) return "Must be more than the price, or 0 to hide it.";
    return "";
  };
  const invalid = dirty.some((p) => problem(p.id));

  const save = async (items: { id: string; price: number | null; originalPrice: number | null }[], done: string) => {
    setSaving(true);
    setMsg(null);
    try {
      const next = await panel.put<Price[]>("/prices", items);
      setData(next);
      setMsg({ ok: true, text: done });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Could not save." });
    } finally {
      setSaving(false);
    }
  };

  const saveAll = () => save(dirty.map((p) => ({ id: p.id, price: Number(draft[p.id].price), originalPrice: Number(draft[p.id].originalPrice || 0) })),
    `Saved ${dirty.length} price${dirty.length > 1 ? "s" : ""}. Website and app show them within a minute.`);

  const set = (id: string, field: "price" | "originalPrice", v: string) =>
    setDraft((d) => ({ ...d, [id]: { ...d[id], [field]: v.replace(/\D/g, "") } }));

  return (
    <>
      <PageHeader title="Prices" subtitle="Change a price here and it is live in about a minute. No website or app update needed."
        actions={<>
          {dirty.length > 0 && <Button variant="ghost" onClick={() => data && setDraft(toDraft(data))} disabled={saving}>Discard</Button>}
          <Button onClick={saveAll} disabled={saving || dirty.length === 0 || invalid}><Save className="h-4 w-4" />Save {dirty.length || ""} change{dirty.length === 1 ? "" : "s"}</Button>
        </>} />
      {msg && <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${msg.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>{msg.text}</div>}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <Loading />}
      {data && (
        <div className="space-y-6">
          {GROUPS.map((g) => {
            const items = data.filter((p) => p.kind === g.kind);
            if (items.length === 0) return null;
            return (
              <Card key={g.kind} title={g.title} action={<span className="text-xs text-slate-400">{g.note}</span>}>
                <Table head={["Item", "Price (₹)", "Struck-through (₹)", "Customer sees", ""]}>
                  {items.map((p) => {
                    const d = draft[p.id] ?? { price: "", originalPrice: "" };
                    const err = problem(p.id);
                    const pr = Number(d.price), or = Number(d.originalPrice || 0);
                    return (
                      <tr key={p.id} className="align-top">
                        <Td>
                          <div className="font-medium text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-400">{p.id}{p.changed && <> · default {rupees(p.defaultPrice)}{p.defaultOriginalPrice ? ` / ${rupees(p.defaultOriginalPrice)}` : ""}</>}</div>
                        </Td>
                        <Td>
                          <input aria-label={`${p.name} price`} inputMode="numeric" value={d.price} onChange={(e) => set(p.id, "price", e.target.value)}
                            className={`w-24 rounded-lg border px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 ${err ? "border-rose-300 focus:ring-rose-100" : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"}`} />
                        </Td>
                        <Td>
                          <input aria-label={`${p.name} struck-through price`} inputMode="numeric" value={d.originalPrice} onChange={(e) => set(p.id, "originalPrice", e.target.value)}
                            className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm tabular-nums outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
                          {err && <div className="mt-1 max-w-[180px] text-xs text-rose-600">{err}</div>}
                        </Td>
                        <Td>
                          <span className="whitespace-nowrap">
                            <span className="text-base font-semibold text-slate-900">{pr === 0 ? "Free" : rupees(pr)}</span>
                            {or > pr && <span className="ml-2 text-sm text-slate-400 line-through">{rupees(or)}</span>}
                            {or > pr && pr > 0 && <span className="ml-2"><Badge color="green">{Math.round((1 - pr / or) * 100)}% off</Badge></span>}
                          </span>
                        </Td>
                        <Td>
                          {p.changed && (
                            <button onClick={() => save([{ id: p.id, price: null, originalPrice: null }], `${p.name} is back to its default price.`)}
                              disabled={saving} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-600">
                              <RotateCcw className="h-3.5 w-3.5" />Default
                            </button>
                          )}
                        </Td>
                      </tr>
                    );
                  })}
                </Table>
              </Card>
            );
          })}
          <p className="text-xs text-slate-400">Payments always use these prices on the server; a price shown in an old browser tab cannot be used to pay less.</p>
        </div>
      )}
    </>
  );
}
