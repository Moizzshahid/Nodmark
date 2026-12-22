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
      <aside aria-label="Example of a confirmed deal">
        <div className="slip">
          <p className="fine">An example deal</p>
          <h2>Logo and brand sheet for Sara’s bakery</h2>
          <dl>
            <dt>Price</dt><dd>$450</dd>
            <dt>Advance</dt><dd>$150</dd>
            <dt>Delivery</dt><dd>12 January</dd>
            <dt>Revisions</dt><dd>2 rounds</dd>
          </dl>
          <div className="sign">Sara Ahmed</div>
          <p className="stamp">Confirmed by client</p>
        </div>
        <p className="quote">When “one small change” shows up, you both know what was agreed.</p>
      </aside>
    </div>
  );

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
