"use client";
import { useState, useEffect } from "react";
import { Plus, Trash2, Tag } from "lucide-react";

type Category = { id: string; name: string; color: string; _count: { tasks: number } };
const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#6366F1", "#14B8A6"];

export default function CategoriesPage() {
  const [token, setToken] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  useEffect(() => {
    const t = localStorage.getItem("task_token");
    if (t) setToken(t);
  }, []);

  useEffect(() => {
    if (!token) return;
    fetch("/api/categories", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(setCategories);
  }, [token]);

  const add = async () => {
    if (!name.trim()) return;
    const r = await fetch("/api/categories", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (r.ok) { setName(""); reload(); }
  };
  const remove = async (id: string) => {
    if (!confirm("刪除此分類？")) return;
    await fetch(`/api/categories?id=${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    reload();
  };
  const reload = () =>
    fetch("/api/categories", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(setCategories);

  return (
    <div>
      <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg mb-4 flex gap-2 items-center">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="分類名稱"
          onKeyDown={e => e.key === "Enter" && add()}
          className="bg-gray-800 border border-gray-700 text-gray-200 rounded px-3 py-2 flex-1 placeholder-gray-500" />
        <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-10 h-10 cursor-pointer rounded" />
        <button onClick={add} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-1"><Plus className="w-4 h-4" /> 新增分類</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {categories.map(c => (
          <div key={c.id} className="rounded-lg p-4 flex flex-col items-center gap-2"
            style={{ background: c.color + "15", border: `2px solid ${c.color}` }}>
            <span className="font-bold text-lg" style={{ color: c.color }}>{c.name}</span>
            <span className="text-xs text-gray-400">{c._count?.tasks ?? 0} 個任務</span>
            <button onClick={() => remove(c.id)} className="text-xs text-red-500 hover:bg-red-900/30 px-2 py-1 rounded flex items-center gap-1"><Trash2 className="w-3 h-3" /></button>
          </div>
        ))}
        {categories.length === 0 && <p className="text-gray-600 col-span-full text-center py-8">還沒有分類，新增一個吧！</p>}
      </div>
    </div>
  );
}