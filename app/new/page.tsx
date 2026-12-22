"use client";
import { useState } from "react";
import { db } from "@/lib/db";

export default function NewDeal() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (+f.advance > +f.price) return setError("Advance cannot be more than the price.");
    setBusy(true);
    const { error } = await db.from("deals").insert({ client_name: f.client_name, work: f.work, currency: f.currency, price: +f.price, advance: +f.advance, due_date: f.due_date, revisions: +f.revisions });
    if (error) { setError("Not saved. Check that you are signed in and every field is filled."); setBusy(false); }
    else location.assign("/");
  }

  return (<form onSubmit={save}>
    <h1>New deal</h1>
    <label>Client name<input name="client_name" required maxLength={80} /></label>
    <label>What you will deliver<textarea name="work" rows={4} required maxLength={2000} /></label>
    <label>Currency<select name="currency"><option value="USD">USD (international client)</option><option value="PKR">PKR (local client)</option></select></label>
    <label>Total price<input name="price" type="number" min="1" step="0.01" required /></label>
    <label>Advance before work starts<input name="advance" type="number" min="0" step="0.01" defaultValue="0" required /></label>
    <label>Deadline<input name="due_date" type="date" required /></label>
    <label>Revisions included<input name="revisions" type="number" min="0" max="50" defaultValue="2" required /></label>
    {error && <p className="err">{error}</p>}
    <button disabled={busy}>{busy ? "Saving…" : "Save deal"}</button>
  </form>);
}
