"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Pager, Person, SearchBox, statusColor, Table, Tabs, Td } from "@/components/ui";
import { API_BASE } from "@/lib/api";
import { ago, date } from "@/lib/format";
import { useList } from "@/lib/useList";

interface Row {
  id: string; team1: string | null; team2: string | null; status: string | null; overs: number; venue: string | null; matchdate: number | null;
  startedat: number | null; completedat: number | null; tournament: string | null; creatorid: string; creatorname: string; creatorphone: string; hasoverlay: boolean;
}

export default function MatchesPage() {
  const [status, setStatus] = useState("LiveNow");
  const { data, error, loading, reload, q, setQ, page, setPage } = useList<Row>("/matches", { status });
  return (
    <>
      <PageHeader title="Matches" subtitle="“Live now” means scoring started in the last 12 hours and the match is not finished." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={status} onChange={setStatus} options={[{ value: "LiveNow", label: "Live now" }, { value: "Live", label: "Marked live" }, { value: "Completed", label: "Completed" }, { value: "", label: "All" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Team, tournament or scorer" />
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.items.length === 0 ? <Empty>{status === "LiveNow" ? "No match is being scored right now." : "No matches found."}</Empty> : data && (
          <>
            <Table head={["Match", "Created by", "Status", "Overs", "Started", "Overlay", ""]}>
              {data.items.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <Td>
                    <div className="font-medium text-slate-900">{m.team1 ?? "?"} vs {m.team2 ?? "?"}</div>
                    <div className="text-xs text-slate-500">{[m.tournament ?? "Single match", m.venue].filter(Boolean).join(" · ")}</div>
                  </Td>
                  <Td><Person id={m.creatorid} name={m.creatorname} phone={m.creatorphone} /></Td>
                  <Td><Badge color={statusColor(m.status)}>{m.status ?? "Not started"}</Badge></Td>
                  <Td className="tabular-nums">{m.overs || "—"}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{m.startedat ? ago(m.startedat) : date(m.matchdate)}</Td>
                  <Td>{m.hasoverlay ? <Badge color="blue">Bundle</Badge> : <span className="text-slate-400">—</span>}</Td>
                  <Td>
                    <a href={`${API_BASE}/match/${m.id}`} target="_blank" rel="noreferrer" aria-label="Open scoreboard" className="text-slate-400 hover:text-brand-600">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Td>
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
