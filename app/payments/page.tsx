"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, ErrorBox, Loading, PageHeader, Person, statusColor, Table, Tabs, Td } from "@/components/ui";
import { panel } from "@/lib/api";
import { ago, date, rupees } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

interface Payment {
  id: string; type: string; status: string; amount: number; utr: string | null; item: string | null; matchid: string | null;
  createdat: number; updatedat: number; confirmedat: number | null; userid: string; username: string | null; userphone: string | null;
}

const TYPE: Record<string, string> = { SUBSCRIPTION: "Subscription", BUNDLE: "Bundle", ADDON: "Add-on", AUCTION: "Auction fee" };

export default function PaymentsPage() {
  const [status, setStatus] = useState("PENDING_VERIFICATION");
  const { data, error, loading, reload } = useLoad(() => panel.get<Payment[]>(`/payments?status=${status}`), [status]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const decide = async (p: Payment, action: "confirm" | "reject") => {
    if (action === "reject" && !confirm(`Reject ${rupees(p.amount)} from ${p.username ?? "this user"} (UTR ${p.utr})?`)) return;
    setBusy(p.id);
    setMsg("");
    try {
      await panel.post(`/payments/${p.id}/${action}`);
      await reload();
      setMsg(action === "confirm" ? `Approved. ${p.item ?? "It"} is unlocked for ${p.username ?? "the user"}.` : "Rejected. The user has been told.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(null);
    }
  };

  const pending = status === "PENDING_VERIFICATION";
  return (
    <>
      <PageHeader title="UPI approvals" subtitle="Check the UTR in your bank app, then approve. Approving unlocks the item and emails the user." />
      <div className="mb-4"><Tabs value={status} onChange={setStatus} options={[
        { value: "PENDING_VERIFICATION", label: "Waiting" }, { value: "CONFIRMED", label: "Approved" }, { value: "REJECTED", label: "Rejected" },
      ]} /></div>
      {msg && <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">{msg}</div>}
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.length === 0 ? <Empty>{pending ? "Nothing waiting. All caught up." : "No payments here."}</Empty> : data && (
          <Table head={["User", "For", "Amount", "UTR", pending ? "Sent" : "Date", pending ? "" : "Status"]}>
            {data.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <Td><Person id={p.userid} name={p.username} phone={p.userphone} /></Td>
                <Td><div className="font-medium text-slate-900">{p.item ?? "—"}</div><div className="text-xs text-slate-500">{TYPE[p.type] ?? p.type}</div></Td>
                <Td className="text-base font-semibold tabular-nums">{rupees(p.amount)}</Td>
                <Td><code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{p.utr ?? "—"}</code></Td>
                <Td className="whitespace-nowrap text-slate-500">{pending ? ago(p.updatedat) : date(p.confirmedat ?? p.updatedat, true)}</Td>
                <Td>
                  {pending ? (
                    <div className="flex justify-end gap-2">
                      <Button small variant="danger" disabled={busy === p.id} onClick={() => decide(p, "reject")}><X className="h-3.5 w-3.5" />Reject</Button>
                      <Button small variant="success" disabled={busy === p.id} onClick={() => decide(p, "confirm")}><Check className="h-3.5 w-3.5" />Approve</Button>
                    </div>
                  ) : <Badge color={statusColor(p.status)}>{p.status}</Badge>}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
