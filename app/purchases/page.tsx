"use client";

import { useState } from "react";
import { PurchaseTable, Purchase } from "@/components/PurchaseTable";
import { Card, Empty, ErrorBox, Loading, PageHeader, Pager, SearchBox, Tabs } from "@/components/ui";
import { initialParam, useList } from "@/lib/useList";

type Kind = "" | "BUNDLE" | "ADDON" | "SUBSCRIPTION" | "AUCTION";

export default function PurchasesPage() {
  const [kind, setKind] = useState<Kind>(() => initialParam("kind") as Kind);
  const { data, error, loading, reload, q, setQ, page, setPage } = useList<Purchase>("/purchases", { kind });
  return (
    <>
      <PageHeader title="Purchases" subtitle="Who bought what, when, how they paid, and how long it lasts." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={kind} onChange={setKind} options={[
          { value: "", label: "All" }, { value: "BUNDLE", label: "Bundles" }, { value: "ADDON", label: "Add-ons" },
          { value: "SUBSCRIPTION", label: "Subscriptions" }, { value: "AUCTION", label: "Auction fees" },
        ]} />
        <SearchBox value={q} onChange={setQ} placeholder="Buyer, phone or item" />
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      <Card>
        {!data && loading ? <Loading /> : data && data.items.length === 0 ? <Empty>No purchases found.</Empty> : data && (
          <>
            <PurchaseTable items={data.items} />
            <Pager page={page} total={data.total} pageSize={data.pageSize} onPage={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
