"use client";
import { useParams } from "next/navigation";
import { money } from "@/lib/db";
import { useDeals, total } from "../../../ui";

export default function Invoice() {
  const { id } = useParams<{ id: string }>();
  const d = useDeals().deals?.find((x) => x.id === id);
  if (!d) return <p>Loading…</p>;
  const m = (n: number) => money(n, d.currency);
  return (<article className="invoice">
    <div className="top"><h1>Invoice</h1><b>NM-{d.id.slice(0, 6).toUpperCase()}</b></div>
    <p>Bill to: <b>{d.client_name}</b><br />Date: {new Date().toLocaleDateString()}</p>
    <table><tbody>
      <tr><td><pre>{d.work}</pre></td><td>{m(+d.price)}</td></tr>
      {d.extras.filter((e: any) => e.status === "confirmed").map((e: any) => <tr key={e.id}><td>Extra: {e.title}</td><td>{m(+e.price)}</td></tr>)}
      <tr><th>Total</th><th>{m(total(d))}</th></tr>
      <tr><td>Received</td><td>{m(+d.received)}</td></tr>
      <tr><th>Balance due</th><th>{m(Math.max(total(d) - +d.received, 0))}</th></tr>
    </tbody></table>
    <button onClick={() => print()}>Print or save as PDF</button> <a href={"/deals/" + id}>Back to deal</a>
  </article>);
}
