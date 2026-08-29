"use client";
import { useState, useEffect } from "react";
import { CheckCircle, Clock, PlayCircle, Plus, Search, Trash2, Edit3, LogOut, LayoutDashboard, ListTodo, Tags, Brain } from "lucide-react";
import CategoriesPage from "@/components/CategoriesPage";
import MemoriesPage from "@/components/MemoriesPage";
import Dashboard from "@/components/Dashboard";

type Task = { id: string; title: string; description: string; status: string; priority: string; category: { name: string; color?: string } | null };
type Category = { id: string; name: string; color: string };

const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];
const STATUSES = ["TODO", "DOING", "DONE"];
const STATUS_ZH: Record<string, string> = { TODO: "待辦", DOING: "進行中", DONE: "完成" };
const PRIORITY_ZH: Record<string, string> = { LOW: "低", MEDIUM: "中", HIGH: "高" };

function StatusIcon({ status }: { status: string }) {
  if (status === "DONE") return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
  if (status === "DOING") return <PlayCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />;
  return <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />;
}

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("user@local.test");
  const [password, setPassword] = useState("123456");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState("MEDIUM");
  const [tab, setTab] = useState<"tasks" | "categories" | "memories" | "dashboard">("dashboard");

  const api = (path: string, opts?: RequestInit) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`/api${path}`, { ...opts, headers: { ...headers, ...(opts?.headers as any) } });
  };

  useEffect(() => {
    const t = localStorage.getItem("task_token");
    const u = localStorage.getItem("task_user");
    if (t) { setToken(t); if (u) setEmail(u); }
  }, []);

  useEffect(() => {
    if (!token) return;
    api("/auth/me").then(r => r.ok || setToken(null));
    loadAll();
  }, [token]);

  const loadAll = async () => {
    const [tr, cr] = await Promise.all([api("/tasks"), api("/categories")]);
    if (tr.ok) setTasks(await tr.json());
    if (cr.ok) setCategories(await cr.json());
  };

  const handleAuth = async () => {
    const path = isRegister ? "/auth/register" : "/auth/login";
    const body = isRegister ? { email, password, name } : { email, password };
    const r = await api(path, { method: "POST", body: JSON.stringify(body) });
    const data = await r.json();
    if (r.ok) {
      localStorage.setItem("task_token", data.token);
      localStorage.setItem("task_user", data.user.email);
      setToken(data.token);
      setEmail(data.user.email);
    } else {
      alert(data.message || "錯誤");
    }
  };

  const addTask = async () => {
    if (!newTitle.trim()) return;
    await api("/tasks", { method: "POST", body: JSON.stringify({ title: newTitle, description: newDesc, priority: newPriority, status: "TODO" }) });
    setNewTitle(""); setNewDesc(""); loadAll();
  };
  const updateTask = async (id: string, updates: any) => {
    await api("/tasks", { method: "PATCH", body: JSON.stringify({ id, ...updates }) });
    loadAll();
  };
  const deleteTask = async (id: string) => {
    await api(`/tasks?id=${id}`, { method: "DELETE" });
    loadAll();
  };

  if (!token) {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="bg-gray-900 border border-gray-700 p-8 rounded-lg w-full max-w-sm">
          <h1 className="text-2xl font-bold mb-6 text-center text-green-400 font-mono">任務管理系統</h1>
          {isRegister && <input placeholder="名稱" value={name} onChange={e => setName(e.target.value)} className="w-full mb-2 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded placeholder-gray-500" />}
          <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full mb-2 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded placeholder-gray-500" />
          <input type="password" placeholder="密碼" value={password} onChange={e => setPassword(e.target.value)} className="w-full mb-4 px-4 py-2 bg-gray-800 border border-gray-700 text-gray-200 rounded placeholder-gray-500" />
          <button onClick={handleAuth} className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">{isRegister ? "註冊" : "登入"}</button>
          <button onClick={() => setIsRegister(!isRegister)} className="w-full mt-2 text-green-400 text-sm">{isRegister ? "已有帳號？登入" : "沒有帳號？註冊"}</button>
          <p className="mt-4 text-xs text-gray-600 text-center">預設：user@local.test / 123456</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 text-white px-6 py-3 flex justify-between items-center">
        <h1 className="font-bold text-green-400 font-mono flex items-center gap-2"><LayoutDashboard className="w-5 h-5" /> 任務管理系統</h1>
        <button onClick={() => { localStorage.clear(); setToken(null); }} className="text-sm bg-gray-800 border border-gray-700 px-3 py-1 rounded text-gray-300 hover:bg-gray-700 flex items-center gap-1"><LogOut className="w-4 h-4" /> 登出</button>
      </header>
      <nav className="flex border-b bg-gray-900 border-gray-800">
              {(["tasks", "categories", "memories", "dashboard"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-6 py-3 ${
                    tab === t ? "border-b-2 border-green-400 font-bold text-green-400" : "text-gray-500"
                  }`}
                >
                  {
                    {
                      tasks: "任務",
                      categories: "分類",
                      memories: "筆記",
                      dashboard: "儀表板",
                    }[t]
                  }
                  </button>
                  ))}
                  </nav>
                  <div className="max-w-5xl mx-auto p-6">
                  {tab === "dashboard" && <Dashboard token={token} />}
                  {tab === "tasks" && (
                  <div>
                  <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg mb-4 flex gap-2 flex-wrap">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                      <input placeholder="任務標題" value={newTitle} onChange={e => setNewTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()}
                        className="bg-gray-800 border border-gray-700 text-gray-200 rounded pl-9 pr-3 py-2 w-full placeholder-gray-500" />
                    </div>
                    <input placeholder="描述" value={newDesc} onChange={e => setNewDesc(e.target.value)}
                      className="bg-gray-800 border border-gray-700 text-gray-200 rounded px-3 py-2 flex-1 min-w-[180px] placeholder-gray-500" />
                    <select value={newPriority} onChange={e => setNewPriority(e.target.value)} className="bg-gray-800 border border-gray-700 text-gray-200 rounded px-3 py-2">
                      <option value="LOW">低</option><option value="MEDIUM">中</option><option value="HIGH">高</option>
                    </select>
                    <button onClick={addTask} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-1"><Plus className="w-4 h-4" /> 新增</button>
                  </div>
                  <div className="space-y-2">
                    {tasks.map(t => (
                      <div key={t.id} className="bg-gray-900 border border-gray-700 p-4 rounded-lg flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <StatusIcon status={t.status} />
                            <h3 className="font-bold text-lg text-gray-200">{t.title}</h3>
                          </div>
                          {t.description && <p className="text-sm text-gray-500 mt-1">{t.description}</p>}
                          <div className="mt-3 flex gap-2 text-xs flex-wrap items-center">
                            <span className={`px-2 py-1 rounded font-medium ${t.status === "DONE" ? "bg-green-900/50 text-green-400" : t.status === "DOING" ? "bg-yellow-900/50 text-yellow-400" : "bg-gray-800 text-gray-400"}`}>{STATUS_ZH[t.status] || t.status}</span>
                            <span className="px-2 py-1 rounded bg-blue-900/30 text-blue-400 font-medium">{PRIORITY_ZH[t.priority] || t.priority}</span>
                            {t.category && <span className="px-2 py-1 rounded font-medium" style={{ background: (t.category.color || "#3B82F6") + "22", color: t.category.color || "#3B82F6" }}>{t.category.name}</span>}
                          </div>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          {STATUSES.map(s => (
                            <button key={s} onClick={() => updateTask(t.id, { status: s })}
                              className={`text-xs px-2 py-1 rounded ${t.status === s ? "bg-green-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>{STATUS_ZH[s]}</button>
                          ))}
                          <button onClick={() => deleteTask(t.id)} className="text-xs px-2 py-1 bg-red-900/30 text-red-400 rounded hover:bg-red-900/50 flex items-center gap-1"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    ))}
                    {tasks.length === 0 && <p className="text-gray-600 text-center py-10 bg-gray-900 border border-gray-700 rounded-lg">還沒有任務，新增一個吧！</p>}
                  </div>
                  </div>
                  )}
                  {tab === "categories" && <CategoriesPage />}
                  {tab === "memories" && <MemoriesPage />}
      </div>
    </main>
  );
}