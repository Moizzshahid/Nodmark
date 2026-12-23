"use client";
import { useEffect, useState } from "react";
import { db, money } from "@/lib/db";

export const label: Record<string, string> = { waiting: "Waiting", confirmed: "Confirmed", disputed: "Needs changes", declined: "Declined" };
export const total = (d: any) => +d.price + d.extras.filter((e: any) => e.status === "confirmed").reduce((s: number, e: any) => s + +e.price, 0);
export const due = (d: any) => (d.status === "confirmed" ? Math.max(total(d) - +d.received, 0) : 0);
export const late = (d: any) => d.status === "confirmed" && due(d) > 0 && d.due_date < new Date().toLocaleDateString("en-CA");
export const sums = (list: any[]) =>
  ["USD", "PKR"].map((c) => [c, list.filter((d) => d.currency === c).reduce((s, d) => s + due(d), 0)] as const)
    .filter(([, n]) => n > 0).map(([c, n]) => money(n, c)).join(" + ") || "Nothing";
export const whatsapp = (text: string) => "https://wa.me/?text=" + encodeURIComponent(text);

export function useDeals() {
  const [deals, setDeals] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  async function load() {
    const res = await db.from("deals").select("*, extras(*)").order("created_at", { ascending: false });
    if (res.error) setError("Could not load. Refresh the page.");
    else setDeals(res.data);
  }
  useEffect(() => {
    db.auth.getSession().then(({ data }) => (data.session ? load() : location.assign("/")));
  }, []);
  return { deals, error, setError, load };
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState("");
  useEffect(() => setPath(location.pathname), []);
  const link = (href: string, text: string) => <a href={href} className={path === href ? "on" : ""}>{text}</a>;
  return (<div className="app">
    <nav>
      <a className="brand" href="/"><img src="/icon.svg" alt="" width={30} height={30} />nodmark</a>
      {link("/", "Overview")}{link("/board", "Task board")}{link("/clients", "Clients")}{link("/reports", "Reports")}{link("/templates", "Templates")}{link("/new", "New deal")}
      <button onClick={async () => { await db.auth.signOut(); location.assign("/"); }}>Sign out</button>
    </nav>
    <div className="page">{children}</div>
  </div>);
}
