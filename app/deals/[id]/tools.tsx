"use client";
import { useState, useEffect } from "react";
import { db, money } from "@/lib/db";
import { useRows, fields } from "../../data";

export function Tools({ deal, reload }: { deal: any; reload: () => void }) {
  const pay = useRows("payments"), time = useRows("time_entries");
  const key = "timer-" + deal.id;
  const [start, setStart] = useState(0);
  useEffect(() => setStart(Number(localStorage.getItem(key)) || 0), [key]);
  const mine = time.rows.filter((t) => t.deal_id === deal.id);
  const log = (minutes: number) => time.run(db.from("time_entries").insert({ deal_id: deal.id, minutes }));
  async function toggle() {
    if (!start) { const now = Date.now(); localStorage.setItem(key, String(now)); return setStart(now); }
    if (await log(Math.min(1440, Math.max(1, Math.round((Date.now() - start) / 60000))))) { localStorage.removeItem(key); setStart(0); }
  }
  return (<>
    <a className="btn" href={`/deals/${deal.id}/invoice`}>Open invoice</a>
    <article><h2>Time</h2>
      <p>{(mine.reduce((s, t) => s + t.minutes, 0) / 60).toFixed(1)} hours tracked{start ? " · timer running since " + new Date(start).toLocaleTimeString() : ""}</p>
      <button onClick={toggle}>{start ? "Stop and save" : "Start timer"}</button>
      {time.error && <p className="err">{time.error}</p>}
    </article>
    {deal.status === "confirmed" && <form onSubmit={async (e) => { const form = e.currentTarget; const f = fields(e); if (await pay.run(db.from("payments").insert({ deal_id: deal.id, amount: +f.amount }))) { form.reset(); reload(); } }}>
      <h2>Payments</h2>
      {pay.rows.filter((p) => p.deal_id === deal.id).map((p) => <p key={p.id}>{new Date(p.created_at).toLocaleDateString()} · <b>{money(+p.amount, deal.currency)}</b> <button type="button" className="light" onClick={async () => { await pay.run(db.from("payments").delete().eq("id", p.id)); reload(); }}>Undo</button></p>)}
      <label>Amount received<input name="amount" type="number" min="0.01" step="0.01" required /></label>
      <button>Add payment</button>{pay.error && <p className="err">{pay.error}</p>}
    </form>}
  </>);
}
