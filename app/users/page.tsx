"use client";

import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Pager, Person, SearchBox, Table, Tabs, Td } from "@/components/ui";
import { date, daysLeft, num, rupees } from "@/lib/format";
import { useList } from "@/lib/useList";
import { useState } from "react";

interface Row {
  id: string; name: string; phone: string; city: string | null; deactivated: boolean; verifiedat: number | null;
  matches: number; tournaments: number; auctions: number; purchases: number; spent: number;
  subscriptionuntil: number | null; free: boolean; admin: boolean;
}

export default function UsersPage() {
  const [filter, setFilter] = useState<"" | "buyers" | "organisers">("");
  const { data, error, loading, reload, q, setQ, page, setPage } = useList<Row>("/users", { filter });

  return (
    <>
      <PageHeader title="Users" subtitle="Everyone on CricsHub. Open a user to see what they bought and organised." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onChange={setFilter} options={[{ value: "", label: "All" }, { value: "buyers", label: "Paying" }, { value: "organisers", label: "Organisers" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Name, phone or city" />
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.items.length === 0 ? <Empty>No users found.</Empty> : data && (
          <>
            <Table head={["User", "City", "Verified on", "Matches", "Tournaments", "Auctions", "Purchases", "Spent", "Plan"]}>
              {data.items.map((u) => {
                const left = daysLeft(u.subscriptionuntil);
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <Td>
                      <div className="flex items-center gap-2">
                        <Person id={u.id} name={u.name} phone={u.phone} />
                        {u.admin && <Badge color="violet">Admin</Badge>}
                        {u.deactivated && <Badge color="red">Deleted</Badge>}
                      </div>
                    </Td>
                    <Td>{u.city || "—"}</Td>
                    <Td className="whitespace-nowrap text-slate-500">{u.verifiedat ? date(u.verifiedat) : "—"}</Td>
                    <Td className="tabular-nums">{num(u.matches)}</Td>
                    <Td className="tabular-nums">{num(u.tournaments)}</Td>
                    <Td className="tabular-nums">{num(u.auctions)}</Td>
                    <Td className="tabular-nums">{num(u.purchases)}</Td>
                    <Td className="tabular-nums">{u.spent > 0 ? rupees(u.spent) : "—"}</Td>
                    <Td>
                      {left != null && left > 0 ? <Badge color="green">Subscribed · {left}d left</Badge>
                        : u.free ? <Badge color="blue">Free access</Badge> : <span className="text-slate-400">—</span>}
                    </Td>
                  </tr>
                );
              })}
            </Table>
            <Pager page={page} total={data.total} pageSize={data.pageSize} onPage={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
