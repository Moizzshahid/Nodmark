"use client";
import { useEffect, useState } from "react";
import { db, money } from "@/lib/db";

const label: Record<string, string> = { waiting: "Waiting for client", confirmed: "Confirmed", disputed: "Client says something is wrong" };

export default function Home() {
  const [deals, setDeals] = useState<any[] | null>(null);
  const [signedIn, setSignedIn] = useState<boolean>();
  const [error, setError] = useState("");

  async function load() {
    const { data } = await db.auth.getSession();
    setSignedIn(!!data.session);
    if (!data.session) return;
    const res = await db.from("deals").select("*").order("created_at", { ascending: false });
    if (res.error) setError("Could not load your deals. Refresh to try again.");
    else setDeals(res.data);
  }
  useEffect(() => {
    load();
    const { data } = db.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") setTimeout(load); });
    return () => data.subscription.unsubscribe();
  }, []);

  if (signedIn === undefined) return <p>Loading…</p>;
  if (!signedIn) return (<>
    <h1>Agree on the work before you start it.</h1>
    <p>Write the price, deadline and revisions. Send one link. Your client says yes.</p>
    <button onClick={() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } })}>Continue with Google</button>
  </>);

  return (<>
    <h1>Your deals</h1>
    <a className="btn" href="/new">New deal</a>
    <button className="light" onClick={async () => { await db.auth.signOut(); location.reload(); }}>Sign out</button>
    {error && <p className="err">{error}</p>}
    {deals?.length === 0 && <p>No deals yet. Start with the job you are discussing right now.</p>}
    {deals?.map((d) => {
      const link = `${location.origin}/c/${d.token}`;
      return (<article key={d.id}>
        <b>{d.client_name}</b> · {money(d.price, d.currency)}
        <div>{label[d.status]} · due {d.due_date} · advance {money(d.advance, d.currency)}</div>
        {d.client_note && <p>“{d.client_note}”</p>}
        <a className="btn" target="_blank" rel="noreferrer" href={"https://wa.me/?text=" + encodeURIComponent("Please check and confirm our deal: " + link)}>Send on WhatsApp</a>
        <button className="light" onClick={() => navigator.clipboard.writeText(link)}>Copy link</button>
      </article>);
    })}
  </>);
}
