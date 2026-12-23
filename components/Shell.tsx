"use client";

import {
  BadgeIndianRupee, CalendarClock, Gavel, Gift, LayoutDashboard, LogOut, Menu, Settings, ShoppingBag, Trophy, Users, Wallet, X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { getAdminName, getToken, panel, signOut } from "@/lib/api";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/users", label: "Users", icon: Users },
  { href: "/purchases", label: "Purchases", icon: ShoppingBag },
  { href: "/payments", label: "UPI approvals", icon: Wallet, badge: true },
  { href: "/auctions", label: "Auctions", icon: Gavel },
  { href: "/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/matches", label: "Matches", icon: CalendarClock },
  { href: "/prices", label: "Prices", icon: BadgeIndianRupee },
  { href: "/access", label: "Free access", icon: Gift },
  { href: "/settings", label: "App settings", icon: Settings },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (path === "/login") { setReady(true); return; }
    if (!getToken()) { router.replace("/login"); return; }
    setReady(true);
  }, [path, router]);

  useEffect(() => {
    if (path === "/login" || !getToken()) return;
    const load = () => panel.get<unknown[]>("/payments").then((p) => setPending(p.length)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [path]);

  useEffect(() => setOpen(false), [path]);

  if (path === "/login") return <>{children}</>;
  if (!ready) return null;

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <Image src="/logo.png" alt="" width={32} height={32} />
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">CricsHub</div>
          <div className="text-[11px] uppercase tracking-wider text-brand-200">Admin</div>
        </div>
      </div>
      <div className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map(({ href, label, icon: Icon, badge }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${active(href) ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
            <Icon className="h-4 w-4" />
            <span className="flex-1">{label}</span>
            {badge && pending > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-slate-900">{pending}</span>}
          </Link>
        ))}
      </div>
      <div className="border-t border-white/10 p-3">
        <div className="px-3 pb-2 text-xs text-slate-400">Signed in as <span className="text-slate-200">{getAdminName()}</span></div>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
          <LogOut className="h-4 w-4" />Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 bg-slate-900 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-slate-900">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-5 text-slate-300"><X className="h-5 w-5" /></button>
            {nav}
          </aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5 text-slate-700" /></button>
        <Image src="/logo.png" alt="" width={24} height={24} />
        <span className="text-sm font-semibold">CricsHub Admin</span>
        {pending > 0 && <Link href="/payments" className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{pending} to approve</Link>}
      </header>
      <main className="lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
