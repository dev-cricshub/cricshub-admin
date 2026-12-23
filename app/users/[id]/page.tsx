"use client";

import { ArrowLeft, Gift } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const SHOW = 10;
import { PurchaseTable, Purchase } from "@/components/PurchaseTable";
import { Badge, Button, Card, Empty, ErrorBox, Loading, PageHeader, Stat, statusColor, Table, Td } from "@/components/ui";
import { panel } from "@/lib/api";
import { date, num, rupees } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

interface Detail {
  id: string; name: string; phone: string; email: string | null; city: string | null; role: string | null;
  deactivated: boolean; verifiedat: number | null; free: boolean; admin: boolean;
  purchases: Purchase[];
  subscriptions: { plan: string; status: string; startdate: number; enddate: number; via: string }[];
  auctions: { id: string; name: string; status: string; createdat: number; startsat: number | null; registrations: number }[];
  tournaments: { id: string; name: string; status: string; startdate: number | null; enddate: number | null; matches: number }[];
  matches: { id: string; team1: string; team2: string; status: string; matchdate: number | null; tournament: string | null }[];
}

export default function UserPage() {
  const { id } = useParams<{ id: string }>();
  const { data: u, error, loading, reload } = useLoad(() => panel.get<Detail>(`/users/${id}`), [id]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [all, setAll] = useState<Record<string, boolean>>({});
  const cut = <T,>(key: string, list: T[]) => (all[key] ? list : list.slice(0, SHOW));
  const more = (key: string, list: unknown[]) => list.length > SHOW && !all[key] ? (
    <button onClick={() => setAll((a) => ({ ...a, [key]: true }))} className="w-full border-t border-slate-100 py-2.5 text-sm font-medium text-brand-600 hover:bg-slate-50">Show all {list.length}</button>
  ) : null;

  const toggleFree = async () => {
    if (!u) return;
    setBusy(true);
    setMsg("");
    try {
      if (u.free) await panel.del(`/settings/free-users/${u.id}`);
      else await panel.post("/settings/free-users", { phone: u.phone });
      await reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not change access.");
    } finally {
      setBusy(false);
    }
  };

  const spent = u?.purchases.reduce((s, p) => s + (p.amount ?? 0), 0) ?? 0;

  return (
    <>
      <Link href="/users" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" />All users</Link>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!u && loading && <Loading />}
      {u && (
        <div className="space-y-6">
          <PageHeader title={u.name || "Unnamed user"}
            subtitle={[`+91 ${u.phone}`, u.city, u.email?.includes("@") ? u.email : null].filter(Boolean).join(" · ")}
            actions={<>
              {u.admin && <Badge color="violet">Admin</Badge>}
              {u.deactivated && <Badge color="red">Account deleted</Badge>}
              <Button variant={u.free ? "danger" : "ghost"} onClick={toggleFree} disabled={busy}>
                <Gift className="h-4 w-4" />{u.free ? "Remove free overlays" : "Give free overlays"}
              </Button>
            </>} />
          {msg && <ErrorBox message={msg} />}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Stat label="Spent" value={rupees(spent)} />
            <Stat label="Purchases" value={num(u.purchases.length)} />
            <Stat label="Matches made" value={u.matches.length >= 30 ? "30+" : num(u.matches.length)} />
            <Stat label="Tournaments" value={num(u.tournaments.length)} />
            <Stat label="Auctions" value={num(u.auctions.length)} />
          </div>

          <Card title="Purchases">
            {u.purchases.length === 0 ? <Empty>Nothing bought yet.</Empty> : <><PurchaseTable items={cut("p", u.purchases)} showUser={false} />{more("p", u.purchases)}</>}
          </Card>

          {u.subscriptions.length > 0 && (
            <Card title="Subscriptions">
              <Table head={["Plan", "Status", "From", "Till", "Paid by"]}>
                {cut("s", u.subscriptions).map((s, i) => (
                  <tr key={i}><Td className="font-medium">{s.plan.replace("_", " ")}</Td><Td><Badge color={statusColor(s.status)}>{s.status}</Badge></Td>
                    <Td>{date(s.startdate)}</Td><Td>{date(s.enddate)}</Td><Td className="text-slate-500">{s.via}</Td></tr>
                ))}
              </Table>
              {more("s", u.subscriptions)}
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Auctions organised">
              {u.auctions.length === 0 ? <Empty>No auctions.</Empty> : (<>
                <Table head={["Auction", "Status", "Players", "Created"]}>
                  {cut("a", u.auctions).map((a) => (
                    <tr key={a.id}><Td className="font-medium">{a.name}</Td><Td><Badge color={statusColor(a.status)}>{a.status}</Badge></Td>
                      <Td className="tabular-nums">{num(a.registrations)}</Td><Td className="text-slate-500">{date(a.createdat)}</Td></tr>
                  ))}
                </Table>
              {more("a", u.auctions)}
              </>)}
            </Card>
            <Card title="Tournaments organised">
              {u.tournaments.length === 0 ? <Empty>No tournaments.</Empty> : (<>
                <Table head={["Tournament", "Status", "Matches", "Starts"]}>
                  {cut("t", u.tournaments).map((t) => (
                    <tr key={t.id}><Td className="font-medium">{t.name}</Td><Td><Badge color={statusColor(t.status)}>{t.status}</Badge></Td>
                      <Td className="tabular-nums">{num(t.matches)}</Td><Td className="whitespace-nowrap text-slate-500">{date(t.startdate)}</Td></tr>
                  ))}
                </Table>
              {more("t", u.tournaments)}
              </>)}
            </Card>
          </div>

          <Card title="Recent matches created">
            {u.matches.length === 0 ? <Empty>No matches.</Empty> : (<>
              <Table head={["Match", "Tournament", "Status", "Date"]}>
                {cut("m", u.matches).map((m) => (
                  <tr key={m.id}><Td className="font-medium">{m.team1 ?? "?"} vs {m.team2 ?? "?"}</Td><Td>{m.tournament ?? "Single match"}</Td>
                    <Td><Badge color={statusColor(m.status)}>{m.status ?? "—"}</Badge></Td><Td className="text-slate-500">{date(m.matchdate)}</Td></tr>
                ))}
              </Table>
              {more("m", u.matches)}
            </>)}
          </Card>
        </div>
      )}
    </>
  );
}
