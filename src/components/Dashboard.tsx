"use client";
import { useState, useEffect } from "react";

type Stats = {
  totalTasks: number;
  todoTasks: number;
  doingTasks: number;
  doneTasks: number;
  totalCategories: number;
  totalMemories: number;
  completionRate: number;
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  category: { name: string; color: string } | null;
  updatedAt: string;
};

type CategoryStat = {
  id: string;
  name: string;
  color: string;
  _count: { tasks: number };
};

const STATUS_ZH: Record<string, string> = { TODO: "待辦", DOING: "進行中", DONE: "完成" };
const PRIORITY_ZH: Record<string, string> = { LOW: "低", MEDIUM: "中", HIGH: "高" };

export default function Dashboard({ token }: { token: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setStats(data.stats);
          setRecentTasks(data.recentTasks);
          setCategoryStats(data.categoryStats);
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-500">載入中...</span>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* 統計卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="總任務" value={stats.totalTasks} color="bg-blue-500" />
        <StatCard label="待辦" value={stats.todoTasks} color="bg-gray-500" />
        <StatCard label="進行中" value={stats.doingTasks} color="bg-yellow-500" />
        <StatCard label="已完成" value={stats.doneTasks} color="bg-green-500" />
      </div>

      {/* 完成率 */}
      <div className="bg-white rounded-lg shadow p-5">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">完成率</span>
          <span className="text-2xl font-bold text-blue-600">{stats.completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${stats.completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* 分類統計 */}
      {categoryStats.length > 0 && (
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="font-bold text-gray-700 mb-3">分類分佈</h3>
          <div className="space-y-2">
            {categoryStats.map((c: CategoryStat) => (
              <div key={c.id} className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: c.color }}
                ></span>
                <span className="text-sm text-gray-600 flex-1">{c.name}</span>
                <span className="text-sm font-medium text-gray-500">{c._count.tasks} 個任務</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 最近任務 */}
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="font-bold text-gray-700 mb-3">最近更新</h3>
        {recentTasks.length === 0 ? (
          <p className="text-gray-400 text-sm">還沒有任務</p>
        ) : (
          <div className="space-y-2">
            {recentTasks.map((t: Task) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b last:border-0">
                <span
                  className={`text-xs px-2 py-1 rounded font-medium ${
                    t.status === "DONE"
                      ? "bg-green-100 text-green-700"
                      : t.status === "DOING"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {STATUS_ZH[t.status] || t.status}
                </span>
                <span className="text-sm text-gray-700 flex-1 truncate">{t.title}</span>
                <span className="text-xs text-gray-400">{PRIORITY_ZH[t.priority] || t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center gap-3">
      <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center`}>
        <span className="text-white font-bold text-sm">{value}</span>
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
