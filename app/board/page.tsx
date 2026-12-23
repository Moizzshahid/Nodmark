"use client";
import { db } from "@/lib/db";
import { Shell, useDeals } from "../ui";
import { useRows, fields } from "../data";

const cols = [["todo", "To do"], ["doing", "In progress"], ["done", "Done"]];
export default function Board() {
  const { deals } = useDeals();
  const { rows, error, run } = useRows("tasks");
  const move = (id: string, status: string) => run(db.from("tasks").update({ status }).eq("id", id));
  return (<Shell>
    <h1>Task board</h1>
    <form className="inline" onSubmit={async (e) => { const form = e.currentTarget; const f = fields(e); if (await run(db.from("tasks").insert({ title: f.title, deal_id: f.deal || null, due: f.due || null }))) form.reset(); }}>
      <input name="title" placeholder="What needs doing?" aria-label="Task" required maxLength={200} />
      <select name="deal" aria-label="Deal"><option value="">No deal</option>{deals?.map((d) => <option key={d.id} value={d.id}>{d.client_name}</option>)}</select>
      <input name="due" type="date" aria-label="Due date" /><button>Add task</button>
    </form>
    {error && <p className="err">{error}</p>}
    <div className="kanban">{cols.map(([key, name]) => (
      <section key={key} onDragOver={(e) => e.preventDefault()} onDrop={(e) => move(e.dataTransfer.getData("id"), key)}>
        <h2>{name} <small>{rows.filter((t) => t.status === key).length}</small></h2>
        {rows.filter((t) => t.status === key).map((t) => (
          <div className="card" key={t.id} draggable onDragStart={(e) => e.dataTransfer.setData("id", t.id)}>
            <b>{t.title}</b>
            <small>{deals?.find((d) => d.id === t.deal_id)?.client_name} {t.due && "· due " + t.due}</small>
            <select aria-label="Move task" value={t.status} onChange={(e) => move(t.id, e.target.value)}>{cols.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
            <button className="light" onClick={() => run(db.from("tasks").delete().eq("id", t.id))}>Remove</button>
          </div>))}
      </section>))}
    </div>
  </Shell>);
}
