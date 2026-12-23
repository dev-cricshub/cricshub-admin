"use client";

import { Badge, Person, Table, Td } from "@/components/ui";
import { date, daysLeft, rupees } from "@/lib/format";

export interface Purchase {
  kind: "BUNDLE" | "ADDON" | "SUBSCRIPTION" | "AUCTION"; id: string; user_id: string; item: string; amount: number | null;
  at: number | null; until: number | null; match_id: string | null; via: string; user_name: string | null; user_phone: string | null;
}

const KIND: Record<Purchase["kind"], { label: string; color: "blue" | "violet" | "green" | "amber" }> = {
  BUNDLE: { label: "Bundle", color: "blue" },
  ADDON: { label: "Add-on", color: "violet" },
  SUBSCRIPTION: { label: "Subscription", color: "green" },
  AUCTION: { label: "Auction fee", color: "amber" },
};

/** "Valid till" for a purchase: subscriptions end on a date, overlays last for their match. */
function validity(p: Purchase) {
  if (p.kind === "SUBSCRIPTION") {
    const left = daysLeft(p.until);
    return (
      <span className="whitespace-nowrap">
        {date(p.until)}{" "}
        {left != null && (left > 0 ? <span className="text-emerald-600">({left}d left)</span> : <span className="text-rose-600">(ended)</span>)}
      </span>
    );
  }
  if (p.kind === "AUCTION") return "One auction";
  return "That match";
}

export function PurchaseTable({ items, showUser = true }: { items: Purchase[]; showUser?: boolean }) {
  return (
    <Table head={[...(showUser ? ["Buyer"] : []), "What", "Type", "Amount", "Paid by", "Bought on", "Valid till"]}>
      {items.map((p) => (
        <tr key={`${p.kind}-${p.id}`} className="hover:bg-slate-50">
          {showUser && <Td><Person id={p.user_id} name={p.user_name} phone={p.user_phone} /></Td>}
          <Td className="font-medium text-slate-900">{p.item}</Td>
          <Td><Badge color={KIND[p.kind].color}>{KIND[p.kind].label}</Badge></Td>
          <Td className="tabular-nums">{p.amount == null ? "—" : p.amount === 0 ? "Free" : rupees(p.amount)}</Td>
          <Td className="text-slate-500">{p.via}</Td>
          <Td className="whitespace-nowrap text-slate-500">{date(p.at, true)}</Td>
          <Td className="text-slate-500">{validity(p)}</Td>
        </tr>
      ))}
    </Table>
  );
}
