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
  const [extras, setExtras] = useState<any[]>([]);

  async function load() {
    const { data, error } = await db.rpc("shared_deal", { p_token: token });
    setDeal(error ? null : data?.[0] ?? null);
    setExtras((await db.rpc("shared_extras", { p_token: token })).data ?? []);
  }
  useEffect(() => { load(); }, [token]);

  async function answer(agree: boolean) {
    if (name.trim().length < 2) return setError("Please type your name first.");
    if (!agree && !note.trim()) return setError("Please write what is wrong.");
    const { data, error } = await db.rpc("answer_deal", { p_token: token, p_version: deal.version, p_name: name, p_agree: agree, p_note: note });
    setError(error ? "Could not send. Try again." : data ? "" : "This deal changed. Please read it again.");
    load();
  }

  async function answerExtra(id: string, agree: boolean) {
    if (name.trim().length < 2) return setError("Please type your name first.");
    const { error } = await db.rpc("answer_extra", { p_token: token, p_extra: id, p_name: name, p_agree: agree });
    setError(error ? "Could not send. Try again." : "");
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
    {extras.length > 0 && <article><h2>Extra work</h2>
      {extras.some((e) => e.status === "waiting") && deal.status === "confirmed" && <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></label>}
      {extras.map((e) => <div key={e.id}><p><b>{e.title}</b><br />{money(e.price, deal.currency)} · {e.status}</p>
        {e.status === "waiting" && <><button onClick={() => answerExtra(e.id, true)}>Approve</button><button className="light" onClick={() => answerExtra(e.id, false)}>Decline</button></>}
      </div>)}
    </article>}
    {error && <p className="err">{error}</p>}
    <p><small>This is a record of what you agreed. It is not a legal contract.</small></p>
  </>);
}
