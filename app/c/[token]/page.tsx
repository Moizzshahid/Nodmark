"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { db, money } from "@/lib/db";

export default function ClientDeal() {
  const { token } = useParams<{ token: string }>();
  const [deal, setDeal] = useState<any>();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await db.rpc("shared_deal", { p_token: token });
    setDeal(error ? null : data?.[0] ?? null);
  }
  useEffect(() => { load(); }, [token]);

  async function answer(agree: boolean) {
    if (name.trim().length < 2) return setError("Please type your name first.");
    if (!agree && !note.trim()) return setError("Please write what is wrong.");
    const { data, error } = await db.rpc("answer_deal", { p_token: token, p_version: deal.version, p_name: name, p_agree: agree, p_note: note });
    setError(error ? "Could not send. Try again." : data ? "" : "This deal changed. Please read it again.");
    load();
  }

  if (deal === undefined) return <p>Loading…</p>;
  if (deal === null) return <p>This link is not available. Ask the person who sent it.</p>;
  return (<>
    <article>
      <h1>Deal for {deal.client_name}</h1>
      <pre>{deal.work}</pre>
      <p><b>Price:</b> {money(deal.price, deal.currency)}<br /><b>Advance:</b> {money(deal.advance, deal.currency)}<br />
        <b>Deadline:</b> {deal.due_date}<br /><b>Revisions included:</b> {deal.revisions}</p>
      {deal.status === "confirmed" && <p><b>Confirmed by {deal.signed_name}</b> on {new Date(deal.responded_at).toLocaleString()}</p>}
      {deal.status === "disputed" && <p>Your note was sent. Wait for an updated deal.</p>}
    </article>
    {deal.status === "confirmed" && <button onClick={() => print()}>Save as PDF</button>}
    {deal.status === "waiting" && <form onSubmit={(e) => e.preventDefault()}>
      <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></label>
      <label>If something is wrong, write it here<textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
      <button onClick={() => answer(true)}>Yes, this is right</button>
      <button className="light" onClick={() => answer(false)}>Something is wrong</button>
    </form>}
    {error && <p className="err">{error}</p>}
    <p><small>This is a record of what you agreed. It is not a legal contract.</small></p>
  </>);
}
