"use client";

import { useState } from "react";
import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Pager, Person, SearchBox, statusColor, Table, Tabs, Td } from "@/components/ui";
import { date, num } from "@/lib/format";
import { useList } from "@/lib/useList";

interface Row {
  id: string; name: string; status: string; format: string | null; balltype: string | null; startdate: number | null; enddate: number | null;
  creatorid: string; creatorname: string; creatorphone: string; matches: number; completed: number;
}

export default function TournamentsPage() {
  const [status, setStatus] = useState("");
  const { data, error, loading, reload, q, setQ, page, setPage } = useList<Row>("/tournaments", { status });
  return (
    <>
      <PageHeader title="Tournaments" subtitle="Every tournament on CricsHub and who runs it." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={status} onChange={setStatus} options={[{ value: "", label: "All" }, { value: "LIVE", label: "Live" }, { value: "PAST", label: "Past" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Tournament, organiser or phone" />
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.items.length === 0 ? <Empty>No tournaments found.</Empty> : data && (
          <>
            <Table head={["Tournament", "Organiser", "Status", "Matches played", "Format", "Dates"]}>
              {data.items.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <Td><div className="font-medium text-slate-900">{t.name}</div>{t.balltype && <div className="text-xs text-slate-500">{t.balltype} ball</div>}</Td>
                  <Td><Person id={t.creatorid} name={t.creatorname} phone={t.creatorphone} /></Td>
                  <Td><Badge color={statusColor(t.status)}>{t.status}</Badge></Td>
                  <Td className="tabular-nums">{num(t.completed)} / {num(t.matches)}</Td>
                  <Td className="text-slate-500">{t.format?.replaceAll("_", " ").toLowerCase() ?? "—"}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{date(t.startdate)} – {date(t.enddate)}</Td>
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
