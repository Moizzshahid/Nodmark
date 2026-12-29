"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { Shell } from "../ui";

export default function Settings() {
  const [theme, setTheme] = useState("light");
  const [email, setEmail] = useState("");
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "light");
    db.auth.getSession().then(({ data }) => (data.session ? setEmail(data.session.user.email ?? "") : location.assign("/")));
  }, []);
  function pick(t: string) {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch {}
  }
  return (<Shell>
    <h1>Settings</h1>
    <article><label>Theme<select value={theme} onChange={(e) => pick(e.target.value)}><option value="light">Light</option><option value="dark">Dark</option></select></label></article>
    <article><p>Signed in as {email}</p><button className="light" onClick={async () => { await db.auth.signOut(); location.assign("/"); }}>Sign out</button></article>
  </Shell>);
}
