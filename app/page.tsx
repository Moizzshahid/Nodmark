"use client";
import { useEffect, useState } from "react";
import { db, money } from "@/lib/db";
import { Shell, useDeals, label, total, due, late, sums, whatsapp } from "./ui";

function Dashboard() {
  const { deals, error } = useDeals();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  if (!deals) return <Shell><p>{error || "Loading…"}</p></Shell>;
  const tests: Record<string, (d: any) => boolean> = { all: () => true, waiting: (d) => d.status !== "confirmed", owed: (d) => due(d) > 0, late, paid: (d) => d.status === "confirmed" && due(d) === 0 };
  const shown = deals.filter((d) => tests[filter](d) && (d.client_name + d.work).toLowerCase().includes(q.toLowerCase()));
  const extras = deals.flatMap((d) => d.extras).filter((e: any) => e.status === "waiting").length;
  return (<Shell>
    <div className="top"><h1>Overview</h1><a className="btn" href="/new">New deal</a></div>
    <div className="stats">
      <div className="hero"><span>Money to collect</span><b>{sums(deals)}</b></div>
      <div><span>Late payments</span><b>{deals.filter(late).length}</b></div>
      <div><span>Waiting for a yes</span><b>{deals.filter((d) => d.status !== "confirmed").length}</b></div>
      <div><span>Extras pending</span><b>{extras}</b></div>
    </div>
    {deals.length === 0 ? <article className="empty"><h2>Add your first deal</h2><p>Use a job you are discussing now. It takes about a minute, then you send your client the link.</p><a className="btn" href="/new">Create a deal</a></article> : <>
      <div className="tools">
        <input aria-label="Search" placeholder="Search client or work" value={q} onChange={(e) => setQ(e.target.value)} />
        {[["all", "All"], ["waiting", "Waiting"], ["owed", "Owes you"], ["late", "Late"], ["paid", "Paid"]].map(([k, t]) => <button key={k} className={filter === k ? "" : "light"} onClick={() => setFilter(k)}>{t}</button>)}
      </div>
      <div className="list">
        {shown.map((d) => <a key={d.id} href={"/deals/" + d.id} className="row">
          <span><b>{d.client_name}</b><small>{d.work.slice(0, 70)}</small></span>
          <span className={"tag " + (late(d) ? "late" : d.status)}>{late(d) ? "Late" : label[d.status]}</span>
          <span className="num"><b>{money(total(d), d.currency)}</b><small>{d.status === "confirmed" ? (due(d) ? money(due(d), d.currency) + " left" : "Paid") : "due " + d.due_date}</small></span>
        </a>)}
        {shown.length === 0 && <p>Nothing matches.</p>}
      </div>
    </>}
  </Shell>);
}

export default function Home() {
  const [signedIn, setSignedIn] = useState<boolean>();
  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = db.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") setSignedIn(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  if (signedIn === undefined) return <p>Loading…</p>;
  if (!signedIn) return (
    <div className="login">
      <section className="enter">
        <div className="brand"><img src="/icon.svg" alt="" width={36} height={36} />nodmark</div>
        <div>
          <h1>Agree first. Then start the work.</h1>
          <p>Put the price, deadline and revisions in one place. Send your client a link and get a clear yes.</p>
          <button className="google" onClick={() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } })}>
            <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-2.7-.4-4H24v7.500h12c-.2 2-1.500 4.900-4.400 6.900l6.800 5.300c4.100-3.800 6.600-9.300 6.600-15.700z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.400-5.800l-6.800-5.300c-1.800 1.300-4.300 2.200-7.600 2.200-5.800 0-10.700-3.800-12.500-9.100l-7 5.400C8 40.900 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.500 28c-.5-1.300-.7-2.600-.7-4s.3-2.800.7-4l-7-5.400C3 17.500 2 20.600 2 24s1 6.500 2.500 9.400z"/><path fill="#EA4335" d="M24 10.900c4.100 0 6.900 1.800 8.500 3.300l6.200-6C34.900 4.600 30 2 24 2 15.400 2 8 7.100 4.500 14.600l7 5.4C13.300 14.700 18.200 10.900 24 10.900z"/></svg>
            Continue with Google
          </button>
          <p className="fine">No password to remember. Your client doesn’t need an account.</p>
        </div>
        <p className="fine">Made in Karachi by Azonix</p>
      </section>
      <aside aria-label="How a deal moves">
        <div className="slip">
          <h2>One deal, start to paid</h2>
          <ol className="steps">
            <li><b>Terms sent</b><span>Price, date and revisions in one link</span></li>
            <li><b>Client confirms</b><span>No account needed</span></li>
            <li><b>Extra work approved</b><span>New price agreed before you start</span></li>
            <li><b>Fully paid</b><span>You always see what is left</span></li>
          </ol>
        </div>
        <p className="quote">Stop doing “one small change” for free.</p>
      </aside>
    </div>
  );

  return <Dashboard />;
}
