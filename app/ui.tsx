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

function Search({ close }: { close: () => void }) {
  const [q, setQ] = useState("");
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { db.from("deals").select("id, client_name, work").then(({ data }) => setList(data ?? [])); }, []);
  const found = list.filter((d) => (d.client_name + " " + d.work).toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  return (<div className="palette" onClick={close}><div role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
    <input autoFocus placeholder="Find a client or project" value={q} onChange={(e) => setQ(e.target.value)} />
    {found.map((d) => <a key={d.id} href={"/deals/" + d.id}><b>{d.client_name}</b> {d.work.slice(0, 50)}</a>)}
    {!found.length && <p>No match.</p>}
  </div></div>);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setPath(location.pathname);
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const link = (href: string, text: string) => <a href={href} className={path === href ? "on" : ""}>{text}</a>;
  return (<div className="app">
    <nav>
      <a className="brand" href="/"><img src="/icon.svg" alt="" width={28} height={28} />Nodmark</a>
      <button className="find" onClick={() => setOpen(true)}>Search (Ctrl K)</button>
      {link("/", "Today")}
      <h3>Work</h3>{link("/new", "New deal")}{link("/board", "Task board")}{link("/templates", "Templates")}
      <h3>Business</h3>{link("/clients", "Clients")}{link("/reports", "Reports")}{link("/settings", "Settings")}
    </nav>
    <div className="page">{children}</div>
    {open && <Search close={() => setOpen(false)} />}
  </div>);
}
