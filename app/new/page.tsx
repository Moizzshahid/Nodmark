"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { Shell } from "../ui";
import { useRows } from "../data";

export default function NewDeal() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [owner, setOwner] = useState(false);
  const [chat, setChat] = useState("");
  const [reading, setReading] = useState(false);

  async function askAi(method: "GET" | "POST") {
    const token = (await db.auth.getSession()).data.session?.access_token;
    return fetch("/api/ai", { method, headers: { authorization: `Bearer ${token}` }, body: method === "POST" ? JSON.stringify({ chat }) : undefined });
  }
  useEffect(() => { askAi("GET").then((r) => r.json()).then((d) => setOwner(d.allowed)).catch(() => {}); }, []);

  async function fill() {
    setReading(true); setError("");
    try {
      const res = await askAi("POST");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      for (const k of ["client_name", "work", "currency", "price", "advance", "due_date", "revisions"]) {
        const el = document.querySelector<HTMLInputElement>(`[name="${k}"]`);
        if (el && data[k] !== undefined && data[k] !== "") el.value = String(data[k]);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read the chat."); }
    setReading(false);
  }

  const templates = useRows("templates").rows;
  function use(id: string) {
    const t = templates.find((x) => x.id === id);
    if (t) for (const k of ["work", "currency", "price", "revisions"]) { const el = document.querySelector<HTMLInputElement>(`[name="${k}"]`); if (el) el.value = String(t[k]); }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (+f.advance > +f.price) return setError("Advance cannot be more than the price.");
    setBusy(true);
    const { error } = await db.from("deals").insert({ client_name: f.client_name, work: f.work, currency: f.currency, price: +f.price, advance: +f.advance, due_date: f.due_date, revisions: +f.revisions });
    if (error) { setError("Not saved. Check that you are signed in and every field is filled."); setBusy(false); }
    else location.assign("/");
  }

  return (<Shell><form onSubmit={save}>
    <h1>New deal</h1>
    {templates.length > 0 && <label>Start from a template<select onChange={(e) => use(e.target.value)}><option value="">Blank</option>{templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    {owner && <div>
      <label>Paste your chat<textarea rows={5} value={chat} maxLength={8000} onChange={(e) => setChat(e.target.value)} /></label>
      <button type="button" className="light" onClick={fill} disabled={reading || !chat.trim()}>{reading ? "Reading…" : "Fill the form"}</button>
      <p><small>Check every field before saving.</small></p>
    </div>}
    <label>Client name<input name="client_name" required maxLength={80} /></label>
    <label>What you will deliver<textarea name="work" rows={4} required maxLength={2000} /></label>
    <label>Currency<select name="currency"><option value="USD">USD (international client)</option><option value="PKR">PKR (local client)</option></select></label>
    <label>Total price<input name="price" type="number" min="1" step="0.01" required /></label>
    <label>Advance before work starts<input name="advance" type="number" min="0" step="0.01" defaultValue="0" required /></label>
    <label>Deadline<input name="due_date" type="date" required /></label>
    <label>Revisions included<input name="revisions" type="number" min="0" max="50" defaultValue="2" required /></label>
    {error && <p className="err">{error}</p>}
    <button disabled={busy}>{busy ? "Saving…" : "Save deal"}</button>
  </form></Shell>);
}
