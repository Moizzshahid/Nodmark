"use client";
import { Shell, useDeals, total, sums } from "../ui";
import { money } from "@/lib/db";

export default function Clients() {
  const { deals, error } = useDeals();
  const names = [...new Set((deals ?? []).map((d) => d.client_name.trim()))];
  return (<Shell>
    <h1>Clients</h1>
    {!deals && <p>{error || "Loading…"}</p>}
    {deals?.length === 0 && <p>Clients appear here after your first deal.</p>}
    {names.map((n) => {
      const mine = deals!.filter((d) => d.client_name.trim() === n);
      return (<article key={n}>
        <div className="top"><h2>{n}</h2><b>Owes: {sums(mine)}</b></div>
        {mine.map((d) => <a className="row" key={d.id} href={"/deals/" + d.id}><span>{d.work.slice(0, 60)}</span><span className="num">{money(total(d), d.currency)}</span></a>)}
      </article>);
    })}
  </Shell>);
}
