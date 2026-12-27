"use client";

import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import { panel } from "@/lib/api";
import { Settings } from "@/lib/settings";

type Growth = NonNullable<Settings["growth"]>;

function Switch({ on, label, disabled, onClick }: { on: boolean; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick}
      className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-emerald-500" : "bg-slate-300"} disabled:opacity-50`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function GrowthCard({ data, onChange }: { data: Settings; onChange: (s: Settings) => void }) {
  const g = data.growth;
  const [reward, setReward] = useState(String(g?.referralReward ?? 1));
  const [cap, setCap] = useState(String(g?.referralMonthlyCap ?? 20));
  const [days, setDays] = useState(String(g?.referralWindowDays ?? 7));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!g) return;
    setReward(String(g.referralReward));
    setCap(String(g.referralMonthlyCap));
    setDays(String(g.referralWindowDays));
  }, [g?.referralReward, g?.referralMonthlyCap, g?.referralWindowDays]);

  if (!g) return null;

  const send = async (body: Partial<Growth>, ask?: string) => {
    if (ask && !confirm(ask)) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await panel.put<Settings>("/settings/growth", body));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const rows: { key: "referralEnabled" | "ratingsVisible" | "leaderboardPublic"; title: string; text: string }[] = [
    { key: "referralEnabled", title: "Referral (invite friends)", text: "\"Invite friends\" in the app. A friend who joins with your code earns you free overlay credits. Each credit unlocks one overlay bundle for free." },
    { key: "ratingsVisible", title: "Player ratings visible", text: "Ratings on player profiles for everyone." },
    { key: "leaderboardPublic", title: "Public leaderboard", text: "The ratings leaderboard for everyone. Needs ratings visible." },
  ];

  return (
    <Card title="Referral & ratings" className="mt-6">
      <div className="flex items-start gap-3 p-5 pb-2 text-sm text-slate-600">
        <Gift className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
        <p>Free credits cost real money (a free overlay is a sale you don't make), so referral starts off.</p>
      </div>
      {error && <p className="mx-5 mb-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      <ul className="divide-y divide-slate-100">
        {rows.map((r) => (
          <li key={r.key} className="flex items-start justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="font-medium text-slate-800">{r.title}</p>
              <p className="mt-0.5 text-sm text-slate-500">{r.text}</p>
            </div>
            <Switch on={!!g[r.key]} label={r.title} disabled={busy}
              onClick={() => send({ [r.key]: !g[r.key] }, r.key === "referralEnabled" && !g.referralEnabled ? "Turn on referral for everyone? Users will start earning free overlay credits." : undefined)} />
          </li>
        ))}
      </ul>
      <div className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-3">
        {[
          { label: "Credits per friend", value: reward, set: setReward, min: 0, max: 10 },
          { label: "Most credits a month per user", value: cap, set: setCap, min: 0, max: 1000 },
          { label: "Days a new user has to enter a code", value: days, set: setDays, min: 1, max: 90 },
        ].map((f) => (
          <label key={f.label} className="block text-sm">
            <span className="font-medium text-slate-700">{f.label}</span>
            <input type="number" min={f.min} max={f.max} value={f.value} onChange={(e) => f.set(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 tabular-nums" />
          </label>
        ))}
        <div className="sm:col-span-3">
          <Button disabled={busy} onClick={() => send({ referralReward: Number(reward), referralMonthlyCap: Number(cap), referralWindowDays: Number(days) })}>
            Save referral numbers
          </Button>
        </div>
      </div>
    </Card>
  );
}
