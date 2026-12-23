"use client";

import { CalendarClock, Gavel, IndianRupee, RefreshCw, Trophy, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { BarChart } from "@/components/BarChart";
import { Button, Card, ErrorBox, Loading, PageHeader, Stat } from "@/components/ui";
import { panel } from "@/lib/api";
import { num, rupees } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

type N = Record<string, number>;
interface Overview {
  users: N; matches: N; tournaments: N; auctions: N; subscriptions: N; registrations: N; revenue: N;
  pendingPayments: number;
  topBundles: { name: string; sold: number; amount: number }[];
  topCities: { city: string; users: number }[];
  daily: { day: string; matches: number; revenue: number }[];
}

const dayLabel = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Dashboard() {
  const { data: d, error, loading, reload } = useLoad(() => panel.get<Overview>("/overview"));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="How CricsHub is doing right now."
        actions={<Button variant="ghost" onClick={reload} disabled={loading}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</Button>} />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!d && loading && <Loading />}
      {d && (
        <div className="space-y-6">
          {d.pendingPayments > 0 && (
            <Link href="/payments" className="flex items-center justify-between rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm text-amber-900 hover:bg-amber-100">
              <span className="flex items-center gap-2 font-medium"><Wallet className="h-4 w-4" />{d.pendingPayments} UPI payment{d.pendingPayments > 1 ? "s" : ""} waiting for your approval</span>
              <span className="font-semibold">Review →</span>
            </Link>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat tone="brand" label="Revenue · 30 days" icon={<IndianRupee className="h-4 w-4" />} value={rupees(d.revenue.last30d)}
              sub={<>Today {rupees(d.revenue.today)} · 7 days {rupees(d.revenue.last7d)}</>} href="/purchases" />
            <Stat label="Users" icon={<Users className="h-4 w-4" />} value={num(d.users.total)}
              sub={<>{num(d.users.verified)} verified · {num(d.users.verified7d)} new this week</>} href="/users" />
            <Stat label="Matches live now" icon={<CalendarClock className="h-4 w-4" />} value={num(d.matches.livenow)}
              sub={<>{num(d.matches.today)} today · {num(d.matches.scored7d)} scored this week</>} href="/matches" />
            <Stat label="Live tournaments" icon={<Trophy className="h-4 w-4" />} value={num(d.tournaments.live)}
              sub={<>{num(d.tournaments.total)} total · {num(d.tournaments.started30d)} started in 30 days</>} href="/tournaments" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Revenue · last 14 days">
              <div className="p-5"><BarChart title="Money received per day" data={d.daily.map((x) => ({ label: dayLabel(x.day), value: Number(x.revenue) }))} format={rupees} /></div>
            </Card>
            <Card title="Matches scored · last 14 days">
              <div className="p-5"><BarChart title="Matches started per day" data={d.daily.map((x) => ({ label: dayLabel(x.day), value: Number(x.matches) }))} format={num} /></div>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Auctions" icon={<Gavel className="h-4 w-4" />} value={num(d.auctions.total)}
              sub={<>{num(d.auctions.live)} live · {num(d.auctions.draft)} draft · {num(d.auctions.completed)} done</>} href="/auctions" />
            <Stat label="Active subscriptions" value={num(d.subscriptions.active)}
              sub={<>{num(d.subscriptions.expiring7d)} end in the next 7 days</>} href="/purchases?kind=SUBSCRIPTION" />
            <Stat label="Player registrations" value={num(d.registrations.total)}
              sub={<>{num(d.registrations.paid)} paid · {rupees(d.registrations.feestoorganisers)} to organisers</>} />
            <Stat label="All matches" value={num(d.matches.total)}
              sub={<>{num(d.matches.completed)} completed · {num(d.matches.live)} marked live</>} href="/matches" />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="Revenue by product">
              <dl className="divide-y divide-slate-100 text-sm">
                {[["Overlay bundles", d.revenue.bundles], ["Add-on overlays", d.revenue.addons], ["Subscriptions (UPI)", d.revenue.subscriptions], ["Auction fees", d.revenue.auctionfees]].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between px-5 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="font-medium tabular-nums">{rupees(v)}</dd></div>
                ))}
                <div className="flex justify-between px-5 py-2.5 font-semibold"><dt>All time</dt><dd className="tabular-nums">{rupees(d.revenue.total)}</dd></div>
              </dl>
            </Card>
            <Card title="Best-selling bundles">
              {d.topBundles.length === 0 ? <p className="px-5 py-8 text-center text-sm text-slate-500">No bundles sold yet.</p> : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {d.topBundles.map((b) => (
                    <li key={b.name} className="flex justify-between px-5 py-2.5"><span className="text-slate-700">{b.name}</span><span className="tabular-nums text-slate-500">{num(b.sold)} sold · {rupees(b.amount)}</span></li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Top cities">
              {d.topCities.length === 0 ? <p className="px-5 py-8 text-center text-sm text-slate-500">No cities yet.</p> : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {d.topCities.map((c) => (
                    <li key={c.city} className="flex justify-between px-5 py-2.5"><span className="text-slate-700">{c.city}</span><span className="tabular-nums text-slate-500">{num(c.users)} users</span></li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
          <p className="text-xs text-slate-400">Revenue counts paid bundles and add-ons, plus confirmed UPI subscriptions and auction fees. Razorpay subscriptions and player registration fees (paid to organisers) are not included.</p>
        </div>
      )}
    </>
  );
}
