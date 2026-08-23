"use client";
import { useState, useEffect } from "react";

type Memory = { id: string; title: string; content: string; source: string; tags: string; aiSummary?: string; createdAt: string };

const SOURCES: Record<string, string> = {
  manual: "手動",
  obsidian: "Obsidian",
  web: "網頁",
  file: "檔案",
};

export default function MemoriesPage() {
  const [token, setToken] = useState<string | null>(null);
  const [items, setItems] = useState<Memory[]>([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Memory | null>(null);
  const [form, setForm] = useState({ title: "", content: "", tags: "", source: "manual" });

  useEffect(() => {
    const t = localStorage.getItem("task_token");
    if (t) setToken(t);
  }, []);

  useEffect(() => {
    if (!token) return;
    reload(query);
  }, [token]);

  const reload = async (q = "") => {
    const r = await fetch(`/api/memories?q=${encodeURIComponent(q)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (r.ok) setItems(await r.json());
  };
  const del = async (id: string) => {
    if (!confirm("刪除這則記憶？")) return;
    await fetch(`/api/memories?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    reload(query);
  };
  const saveEdit = async () => {
    if (!editing) return;
    const r = await fetch(`/api/memories/update`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing.id, ...form }),
    });
    if (r.ok) { setEditing(null); reload(query); }
  };
  const create = async () => {
    if (!form.title.trim()) return;
    const r = await fetch("/api/memories", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (r.ok) { setForm({ title: "", content: "", tags: "", source: "manual" }); reload(query); }
  };
  const startEdit = (m: Memory) => {
    setEditing(m);
    setForm({ title: m.title, content: m.content, tags: m.tags, source: m.source });
  };

  const fmt = (d: string) => new Date(d).toLocaleString("zh-TW");

  if (editing) {
    return (
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-bold mb-3">編輯記憶</h2>
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="標題"
          className="w-full border rounded px-3 py-2 mb-2" />
        <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="內容"
          className="w-full border rounded px-3 py-2 mb-2 h-32" />
        <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="標籤（逗號分隔）"
          className="w-full border rounded px-3 py-2 mb-2" />
        <div className="flex gap-2">
          <button onClick={saveEdit} className="bg-blue-600 text-white px-4 py-2 rounded">儲存</button>
          <button onClick={() => setEditing(null)} className="bg-gray-200 px-4 py-2 rounded">取消</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white p-4 rounded shadow mb-4 flex gap-2 items-center">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="搜尋記憶..."
          onKeyDown={e => e.key === "Enter" && reload(query)}
          className="border rounded px-3 py-2 flex-1" />
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="新標題"
          className="border rounded px-3 py-2 w-48" />
        <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="內容"
          className="border rounded px-3 py-2 w-48 h-10" />
        <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} className="border rounded px-2 py-2">
          {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button onClick={create} className="bg-blue-600 text-white px-4 py-2 rounded whitespace-nowrap">新增記憶</button>
      </div>
      <div className="space-y-3">
        {items.map(m => (
          <div key={m.id} className="bg-white p-4 rounded shadow flex justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-lg">{m.title}</h3>
                <span className="text-xs text-gray-400">{SOURCES[m.source] || m.source}</span>
              </div>
              <p className="text-gray-600 mt-1 whitespace-pre-wrap">{m.content}</p>
              {m.tags && <div className="mt-2 flex flex-wrap gap-1">{m.tags.split(",").filter(Boolean).map(t => (
                <span key={t.trim()} className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-600">{t.trim()}</span>
              ))}</div>}
              {m.aiSummary && <p className="mt-2 text-sm text-gray-400 italic">🤖 {m.aiSummary}</p>}
              <p className="text-xs text-gray-300 mt-2">{fmt(m.createdAt)}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => startEdit(m)} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100">編輯</button>
              <button onClick={() => del(m.id)} className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100">刪除</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-400 text-center py-8">還沒有記憶</p>}
      </div>
    </div>
  );
}