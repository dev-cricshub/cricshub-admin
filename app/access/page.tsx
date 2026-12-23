"use client";

import { Gift, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Person, Table, Td } from "@/components/ui";
import { panel } from "@/lib/api";
import { Settings } from "@/lib/settings";
import { useLoad } from "@/lib/useLoad";

export default function AccessPage() {
  const { data, error, loading, reload, setData } = useLoad(() => panel.get<Settings>("/settings"));
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(phone)) { setMsg({ ok: false, text: "Enter a 10-digit phone number." }); return; }
    setBusy(true);
    setMsg(null);
    try {
      setData(await panel.post<Settings>("/settings/free-users", { phone }));
      setMsg({ ok: true, text: `+91 ${phone} now has every overlay free.` });
      setPhone("");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not add." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string, name: string) => {
    if (!confirm(`Remove free overlays from ${name}?`)) return;
    setBusy(true);
    try {
      setData(await panel.del<Settings>(`/settings/free-users/${id}`));
      setMsg({ ok: true, text: `${name} no longer has free overlays.` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not remove." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Free access" subtitle="People here get every overlay bundle, add-on and subscription feature free, on all their matches." />
      <Card className="mb-6">
        <form onSubmit={add} className="flex flex-wrap items-end gap-3 p-5">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Phone number of a CricsHub user</span>
            <div className="mt-1.5 flex rounded-lg border border-slate-200 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
              <span className="flex items-center border-r border-slate-200 px-3 text-sm text-slate-500">+91</span>
              <input inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                className="w-48 rounded-r-lg px-3 py-2 text-sm outline-none" placeholder="10-digit number" />
            </div>
          </label>
          <Button type="submit" disabled={busy}><Gift className="h-4 w-4" />Give free overlays</Button>
        </form>
      </Card>
      {msg && <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${msg.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>{msg.text}</div>}
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card title="Added from this panel">
        {!data && loading ? <Loading /> : data && data.freeUsers.length === 0 ? <Empty>No one added yet.</Empty> : data && (
          <Table head={["User", ""]}>
            {data.freeUsers.map((u) => (
              <tr key={u.id}>
                <Td><Person id={u.id} name={u.name} phone={u.phone} /></Td>
                <Td className="text-right"><Button small variant="danger" disabled={busy} onClick={() => remove(u.id, u.name)}><Trash2 className="h-3.5 w-3.5" />Remove</Button></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <p className="mt-4 text-xs text-slate-400">Accounts given free access on the server before this panel (OVERLAY_FREE_USER_IDS) and admins also have it; they show as “Free access” on the Users page but can only be removed on the server.</p>
    </>
  );
}
