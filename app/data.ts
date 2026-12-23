"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";

export function useRows(table: string) {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState("");
  async function load() {
    const res = await db.from(table).select("*").order("created_at", { ascending: false }).limit(1000);
    if (res.error) setError("Could not load. Refresh the page.");
    else setRows(res.data);
  }
  useEffect(() => { load(); }, [table]);
  async function run(q: PromiseLike<{ error: any }>) {
    const { error } = await q;
    setError(!error ? "" : error.message.startsWith("Too many") ? error.message : "That did not save. Try again.");
    await load();
    return !error;
  }
  return { rows, error, run };
}
export const fields = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};
