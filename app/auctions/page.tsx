"use client";

import { useState } from "react";
import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Pager, Person, SearchBox, statusColor, Table, Tabs, Td } from "@/components/ui";
import { date, num } from "@/lib/format";
import { useList } from "@/lib/useList";

interface Row {
  id: string; name: string; status: string; tournament: string | null; createdat: number; startsat: number | null; endedat: number | null;
  ownerid: string; ownername: string; ownerphone: string; registrations: number; paidregistrations: number; feepaid: boolean;
}

export default function AuctionsPage() {
  const [status, setStatus] = useState("");
  const { data, error, loading, reload, q, setQ, page, setPage } = useList<Row>("/auctions", { status });
  return (
    <>
      <PageHeader title="Auctions" subtitle="Who is running player auctions, and how many players signed up." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "LIVE", label: "Live" }, { value: "DRAFT", label: "Draft" }, { value: "COMPLETED", label: "Completed" }, { value: "CANCELLED", label: "Cancelled" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Auction, organiser or phone" />
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.items.length === 0 ? <Empty>No auctions found.</Empty> : data && (
          <>
            <Table head={["Auction", "Organiser", "Status", "Players", "Paid regs", "Creation fee", "Starts", "Created"]}>
              {data.items.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <Td><div className="font-medium text-slate-900">{a.name}</div>{a.tournament && <div className="text-xs text-slate-500">{a.tournament}</div>}</Td>
                  <Td><Person id={a.ownerid} name={a.ownername} phone={a.ownerphone} /></Td>
                  <Td><Badge color={statusColor(a.status)}>{a.status}</Badge></Td>
                  <Td className="tabular-nums">{num(a.registrations)}</Td>
                  <Td className="tabular-nums">{num(a.paidregistrations)}</Td>
                  <Td>{a.feepaid ? <Badge color="green">Paid</Badge> : <span className="text-slate-400">Free / not paid</span>}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{date(a.startsat, true)}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{date(a.createdat)}</Td>
                </tr>
              ))}
            </Table>
            <Pager page={page} total={data.total} pageSize={data.pageSize} onPage={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
