"use client";
import { db, money } from "@/lib/db";
import { Shell } from "../ui";
import { useRows, fields } from "../data";

export default function Templates() {
  const { rows, error, run } = useRows("templates");
  return (<Shell>
    <h1>Saved templates</h1>
    <form onSubmit={async (e) => { const form = e.currentTarget; const f = fields(e); if (await run(db.from("templates").insert({ name: f.name, work: f.work, currency: f.currency, price: +f.price, revisions: +f.revisions }))) form.reset(); }}>
      <label>Name<input name="name" required maxLength={60} placeholder="Logo package" /></label>
      <label>What you deliver<textarea name="work" required maxLength={2000} rows={3} /></label>
      <label>Currency<select name="currency"><option>USD</option><option>PKR</option></select></label>
      <label>Price<input name="price" type="number" min="1" step="0.01" required /></label>
      <label>Revisions<input name="revisions" type="number" min="0" max="50" defaultValue="2" required /></label>
      <button>Save template</button>{error && <p className="err">{error}</p>}
    </form>
    {rows.map((t) => <article key={t.id}><div className="top"><h2>{t.name}</h2><b>{money(t.price, t.currency)}</b></div><pre>{t.work}</pre><button className="light" onClick={() => run(db.from("templates").delete().eq("id", t.id))}>Delete</button></article>)}
  </Shell>);
}
