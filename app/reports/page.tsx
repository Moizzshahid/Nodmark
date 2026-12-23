"use client";
import { money } from "@/lib/db";
import { Shell, useDeals } from "../ui";
import { useRows } from "../data";

export default function Reports() {
  const { deals } = useDeals();
  const pay = useRows("payments").rows;
  const time = useRows("time_entries").rows;
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return d; });
  const income = (c: string, m: Date) => pay.filter((p) => new Date(p.created_at).toDateString().slice(4, 7) === m.toDateString().slice(4, 7) && new Date(p.created_at).getFullYear() === m.getFullYear() && deals?.find((d) => d.id === p.deal_id)?.currency === c).reduce((s, p) => s + +p.amount, 0);
  return (<Shell>
    <h1>Reports</h1>
    {["USD", "PKR"].map((c) => {
      const values = months.map((m) => income(c, m)), max = Math.max(...values);
      return max > 0 && <article key={c}><h2>Money received ({c})</h2><div className="bars">{months.map((m, i) => <div key={i}><small>{money(values[i], c)}</small><i style={{ height: (values[i] / max) * 120 + 2 }} /><span>{m.toLocaleString("en", { month: "short" })}</span></div>)}</div></article>;
    })}
    <article><h2>What each hour earned you</h2>
      {deals?.map((d) => { const h = time.filter((t) => t.deal_id === d.id).reduce((s, t) => s + t.minutes, 0) / 60; return h > 0 && <p key={d.id}><b>{d.client_name}</b>: {h.toFixed(1)} hours, {money(+d.received / h, d.currency)} per hour received</p>; })}
      {!time.length && <p>Track time on a deal to see your real hourly rate.</p>}
    </article>
  </Shell>);
}
