"use client";

import { Save, Smartphone } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { panel } from "@/lib/api";
import { Settings } from "@/lib/settings";
import { useLoad } from "@/lib/useLoad";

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
        </Card>
      )}
    </>
  );
}
