"use client";

import { Bot, CheckCircle2, KeyRound, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge, Button, Card } from "@/components/ui";
import { panel } from "@/lib/api";
import { AiProvider, Settings } from "@/lib/settings";

const PROVIDERS: { value: AiProvider; label: string; defaultModel: string; keyHelp: string }[] = [
  { value: "off", label: "Off", defaultModel: "", keyHelp: "" },
  { value: "gemini", label: "Google Gemini", defaultModel: "gemini-2.5-flash", keyHelp: "From aistudio.google.com → Get API key" },
  { value: "claude", label: "Anthropic Claude", defaultModel: "claude-haiku-5-5", keyHelp: "From platform.claude.com → API keys" },
];

type TestResult = { ok: boolean; reply?: string; error?: string; ms?: number };

export function AiModelCard({ data, onChange }: { data: Settings; onChange: (s: Settings) => void }) {
  const m = data.ai?.model;
  const [provider, setProvider] = useState<AiProvider>((m?.provider as AiProvider) ?? "off");
  const [model, setModel] = useState(m?.model ?? "");
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [test, setTest] = useState<TestResult | null>(null);

  useEffect(() => {
    setProvider((m?.provider as AiProvider) ?? "off");
    setModel(m?.model ?? "");
  }, [m?.provider, m?.model]);

  if (!m) return null;
  const info = PROVIDERS.find((p) => p.value === provider)!;
  const hint = provider === "gemini" ? m.geminiKeyHint : provider === "claude" ? m.claudeKeyHint : null;
  const needsKey = provider !== "off";

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      if (provider !== "off" && !key && !hint) throw new Error(`Paste the ${info.label} API key first.`);
      if (provider !== "off" && !confirm(`Use ${info.label} for the assistant and voice scoring? Calls are billed to this key.`)) return;
      const body: Record<string, string> = { provider, model: model.trim() };
      if (key) body[provider === "gemini" ? "geminiKey" : "claudeKey"] = key.trim();
      onChange(await panel.put<Settings>("/settings/ai-model", body));
      setKey("");
      setSaved(true);
    });

  const removeKey = (which: "gemini" | "claude") =>
    run(async () => {
      if (!confirm(`Remove the saved ${which === "gemini" ? "Gemini" : "Claude"} key?`)) return;
      const nextProvider = m.provider === which ? "off" : m.provider ?? "";
      onChange(await panel.put<Settings>("/settings/ai-model", { provider: nextProvider, model: m.model ?? "", [`${which}Key`]: "" }));
    });

  const useEnv = () =>
    run(async () => {
      if (!confirm("Forget the admin choice and use the server's env settings (AGENT_PROVIDER) again?")) return;
      onChange(await panel.put<Settings>("/settings/ai-model", { provider: "", model: "" }));
    });

  const runTest = () =>
    run(async () => {
      setTest(null);
      setTest(await panel.post<TestResult>("/settings/ai-model/test", { provider, model: model.trim(), key: key.trim() }));
    });

  return (
    <Card title="AI model" className="mt-6">
      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3 text-sm text-slate-600">
          <Bot className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
          <div className="space-y-1">
            <p>The model behind the AI assistant and the AI part of voice scoring. A change reaches the app within a minute, no deploy needed.</p>
            <p className="flex flex-wrap items-center gap-2">
              Running now: <Badge color={m.running === "off" ? "gray" : "violet"}>{m.running}</Badge>
              <span className="text-xs text-slate-400">set from {m.source}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Provider</span>
            <select value={provider} onChange={(e) => { setProvider(e.target.value as AiProvider); setKey(""); setTest(null); }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2">
              {PROVIDERS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </label>
          {needsKey && (
            <label className="block text-sm">
              <span className="font-medium text-slate-700">Model <span className="font-normal text-slate-400">(empty = {info.defaultModel})</span></span>
              <input value={model} onChange={(e) => setModel(e.target.value)} placeholder={info.defaultModel} spellCheck={false}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm" />
            </label>
          )}
        </div>

        {needsKey && (
          <label className="block text-sm">
            <span className="flex items-center gap-2 font-medium text-slate-700">
              <KeyRound className="h-4 w-4" /> {info.label} API key
              {hint && <Badge color="green">saved {hint}</Badge>}
            </span>
            <input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} spellCheck={false}
              placeholder={hint ? "Leave empty to keep the saved key" : "Paste the key"}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm" />
            <span className="mt-1 block text-xs text-slate-400">{info.keyHelp}. Stored encrypted; this page never shows it again.</span>
          </label>
        )}

        {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
        {saved && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Saved.</p>}
        {test && (
          <p className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${test.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
            {test.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{test.ok ? `Works. The model answered "${test.reply}" in ${test.ms} ms.` : `Did not work: ${test.error}`}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy} onClick={save}>Save</Button>
          {needsKey && <Button variant="ghost" disabled={busy || (!key && !hint)} onClick={runTest}>Test key</Button>}
          {m.geminiKeyHint && <Button small variant="ghost" disabled={busy} onClick={() => removeKey("gemini")}>Remove Gemini key</Button>}
          {m.claudeKeyHint && <Button small variant="ghost" disabled={busy} onClick={() => removeKey("claude")}>Remove Claude key</Button>}
          {m.source === "admin" && <Button small variant="ghost" disabled={busy} onClick={useEnv}>Use server env instead</Button>}
        </div>
        {!m.canStoreKeys && <p className="text-xs text-amber-600">The server has no JWT_SECRET, so keys can't be saved here.</p>}
      </div>
    </Card>
  );
}
