"use client";
import { useParams } from "next/navigation";
import { db, money } from "@/lib/db";
import { Shell, useDeals, label, total, due, whatsapp } from "../../ui";

export default function Deal() {
  const { id } = useParams<{ id: string }>();
  const { deals, error, setError, load } = useDeals();
  const d = deals?.find((x) => x.id === id);
  if (!d) return <Shell><p>{deals ? "Deal not found." : error || "Loading…"}</p></Shell>;
  const link = `${location.origin}/c/${d.token}`;
  const m = (n: number) => money(n, d.currency);

  async function run(q: PromiseLike<{ error: unknown }>) {
    const res = await q;
    setError(res.error ? "That did not save. Check the values and try again." : "");
    await load();
  }
  const update = (v: object) => run(db.from("deals").update(v).eq("id", id));
  function submit(fn: (f: Record<string, string>) => PromiseLike<void>) {
    return async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault(); const form = e.currentTarget;
      await fn(Object.fromEntries(new FormData(form)) as Record<string, string>); form.reset();
    };
  }

  return (<Shell>
    <div className="top"><h1>{d.client_name}</h1><span className={"tag " + d.status}>{label[d.status]}</span></div>
    <div className="stats">
      <div className="hero"><span>Left to collect</span><b>{m(due(d))}</b></div>
      <div><span>Total with extras</span><b>{m(total(d))}</b></div>
      <div><span>Received</span><b>{m(+d.received)}</b></div>
      <div><span>Revisions used</span><b>{d.revisions_used} of {d.revisions}</b></div>
    </div>
    {error && <p className="err">{error}</p>}
    {d.client_note && d.status === "disputed" && <article><b>Client says:</b> {d.client_note}</article>}
    <article><h2>Agreed work</h2><pre>{d.work}</pre><p>Deadline {d.due_date} · Advance {m(+d.advance)}</p>
      <a className="btn" target="_blank" rel="noreferrer" href={whatsapp(`Please check and confirm our deal: ${link}`)}>Send on WhatsApp</a>
      <button className="light" onClick={() => navigator.clipboard.writeText(link)}>Copy link</button>
      {due(d) > 0 && <a className="btn light" target="_blank" rel="noreferrer" href={whatsapp(`Hi ${d.client_name}, a friendly reminder: ${m(due(d))} is still pending for our work. Details: ${link}`)}>Payment reminder</a>}
      <button className="light" onClick={() => update({ link_active: !d.link_active })}>{d.link_active ? "Turn link off" : "Turn link on"}</button>
    </article>
    {d.status !== "confirmed" && <form onSubmit={submit((f) => update({ work: f.work, price: +f.price }))} key={d.version}>
      <h2>Fix the terms</h2>
      <label>Work<textarea name="work" rows={3} defaultValue={d.work} required maxLength={2000} /></label>
      <label>Price<input name="price" type="number" min="1" step="0.01" defaultValue={d.price} required /></label>
      <button>Save and ask again</button>
    </form>}
    {d.status === "confirmed" && <>
      <form onSubmit={submit((f) => update({ received: +d.received + +f.amount }))}>
        <h2>Record a payment</h2>
        <label>Amount received<input name="amount" type="number" min="0.01" step="0.01" required /></label>
        <button>Add payment</button>
        {+d.received < +d.advance && <p className="err">Advance of {m(+d.advance)} is not fully received yet.</p>}
      </form>
      <article><h2>Revisions</h2>
        <button onClick={() => update({ revisions_used: d.revisions_used + 1 })}>Count a revision</button>
        <button className="light" disabled={!d.revisions_used} onClick={() => update({ revisions_used: d.revisions_used - 1 })}>Undo</button>
        {d.revisions_used >= d.revisions && <p className="err">Free revisions are used up. Add the next one as extra work.</p>}
      </article>
      <form onSubmit={submit((f) => run(db.from("extras").insert({ deal_id: id, title: f.title, price: +f.price })))}>
        <h2>Extra work</h2>
        {d.extras.map((e: any) => <p key={e.id}>{e.title} · <b>{m(+e.price)}</b> <span className={"tag " + e.status}>{label[e.status]}</span></p>)}
        <label>What did they ask for?<input name="title" required maxLength={300} /></label>
        <label>Price for it<input name="price" type="number" min="0" step="0.01" required /></label>
        <button>Add extra</button>
        <a className="btn light" target="_blank" rel="noreferrer" href={whatsapp(`Please approve the extra work before I start it: ${link}`)}>Ask client to approve</a>
      </form>
    </>}
    {d.status !== "confirmed" && <button className="light" onClick={async () => { if (!d.ok) { d.ok = true; setError("Press Delete again to remove this deal."); return; } await db.from("deals").delete().eq("id", id); location.assign("/"); }}>Delete deal</button>}
  </Shell>);
}
