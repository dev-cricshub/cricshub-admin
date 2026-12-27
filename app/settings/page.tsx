"use client";

import { RefreshCw, Save, Smartphone, Zap } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { panel } from "@/lib/api";
import { Settings } from "@/lib/settings";
import { useLoad } from "@/lib/useLoad";
import { AiFeaturesCard } from "./AiFeaturesCard";
import { AiModelCard } from "./AiModelCard";
import { GrowthCard } from "./GrowthCard";

export default function SettingsPage() {
  const { data, error, loading, reload, setData } = useLoad(() => panel.get<Settings>("/settings"));
  const [version, setVersion] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { if (data) setVersion(data.minimumVersion); }, [data]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(version)) { setMsg({ ok: false, text: "Write the version like 4.1.5." }); return; }
    if (!confirm(`Everyone on an app older than ${version} will have to update before they can use CricsHub. Is ${version} already live on the Play Store?`)) return;
    setBusy(true);
    setMsg(null);
    try {
      setData(await panel.put<Settings>("/settings/app-version", { version }));
      setMsg({ ok: true, text: `Force update set to ${version}. Apps check this when they open.` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save." });
    } finally {
      setBusy(false);
    }
  };

  const setAuto = async (enabled: boolean) => {
    setBusy(true);
    setMsg(null);
    try {
      setData(await panel.put<Settings>("/settings/auto-force-update", { enabled }));
      setMsg({ ok: true, text: enabled ? "Auto force update is on. A new Play Store version becomes the minimum by itself." : "Auto force update is off." });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save." });
    } finally {
      setBusy(false);
    }
  };

  const checkPlay = async () => {
    setBusy(true);
    try {
      setData(await panel.post<Settings>("/settings/play-check", {}));
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not check." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="App settings" subtitle="Changes here apply without a deploy." />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data && loading && <Loading />}
      {data && (
        <Card title="Force update">
          <form onSubmit={save} className="space-y-4 p-5">
            <div className="flex items-start gap-3 text-sm text-slate-600">
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <p>The CricsHub app asks people on an older version to update from the Play Store. Only raise this after the new version shows on the Play Store, or nobody will be able to update.</p>
            </div>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Minimum app version</span>
              <input value={version} onChange={(e) => setVersion(e.target.value.trim())} placeholder="4.1.5"
                className="mt-1.5 block w-40 rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              <span className="mt-1 block text-xs text-slate-400">Server default: {data.defaultMinimumVersion}</span>
            </label>
            {msg && <div className={`rounded-xl border px-4 py-3 text-sm ${msg.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>{msg.text}</div>}
            <Button type="submit" disabled={busy || version === data.minimumVersion}><Save className="h-4 w-4" />Save</Button>
          </form>
          <div className="space-y-3 border-t border-slate-100 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <Zap className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-medium text-slate-800">Auto force update</p>
                  <p>When the Play Store starts serving a newer version, it becomes the minimum version by itself. Checked every 15 minutes.</p>
                </div>
              </div>
              <button type="button" role="switch" aria-checked={data.autoForceUpdate} disabled={busy} onClick={() => setAuto(!data.autoForceUpdate)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${data.autoForceUpdate ? "bg-emerald-500" : "bg-slate-300"} disabled:opacity-50`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${data.autoForceUpdate ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span>On the Play Store now: <b className="tabular-nums text-slate-900">{data.playVersion ?? "not checked yet"}</b></span>
              {data.playCheckedAt && <span className="text-xs text-slate-400">checked {new Date(data.playCheckedAt).toLocaleTimeString()}</span>}
              <Button small variant="ghost" disabled={busy} onClick={checkPlay}><RefreshCw className="h-4 w-4" />Check now</Button>
            </div>
            {data.playCheckError && <p className="text-xs text-rose-600">{data.playCheckError}</p>}
          </div>
        </Card>
      )}
      {data && <AiModelCard data={data} onChange={setData} />}
      {data && <AiFeaturesCard data={data} onChange={setData} />}
      {data && <GrowthCard data={data} onChange={setData} />}
    </>
  );
}
