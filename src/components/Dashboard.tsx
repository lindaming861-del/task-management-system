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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-400">載入中...</span>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-4">
      {/* 環境狀態 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
        <h2 className="text-green-400 font-mono text-sm mb-3">⚕ 系統狀態</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <StatusItem label="總任務" value={stats.totalTasks} />
          <StatusItem label="分類" value={stats.totalCategories} />
          <StatusItem label="筆記" value={stats.totalMemories} />
          <StatusItem label="完成率" value={`${stats.completionRate}%`} />
        </div>
      </div>

      {/* 任務狀態 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
        <h2 className="text-green-400 font-mono text-sm mb-3">◆ 任務概覽</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatBox label="待辦" value={stats.todoTasks} color="text-gray-300" bg="bg-gray-800" />
          <StatBox label="進行中" value={stats.doingTasks} color="text-yellow-400" bg="bg-yellow-900/30" />
          <StatBox label="已完成" value={stats.doneTasks} color="text-green-400" bg="bg-green-900/30" />
          <StatBox label="全部" value={stats.totalTasks} color="text-blue-400" bg="bg-blue-900/30" />
        </div>
      </div>

      {/* 完成率進度條 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-400 text-sm">完成進度</span>
          <span className="text-green-400 font-mono font-bold">{stats.completionRate}%</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${stats.completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* 分類分佈 */}
      {categoryStats.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
          <h2 className="text-green-400 font-mono text-sm mb-3">◆ 分類統計</h2>
          <div className="space-y-2">
            {categoryStats.map((c: CategoryStat) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.color }}></span>
                <span className="text-gray-300 text-sm flex-1">{c.name}</span>
                <span className="text-gray-500 text-xs font-mono">{c._count.tasks}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 最近任務 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
        <h2 className="text-green-400 font-mono text-sm mb-3">◆ 最近更新</h2>
        {recentTasks.length === 0 ? (
          <p className="text-gray-600 text-sm">還沒有任務</p>
        ) : (
          <div className="space-y-1">
            {recentTasks.map((t: Task) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                <span
                  className={`text-xs px-2 py-0.5 rounded font-mono ${
                    t.status === "DONE"
                      ? "bg-green-900/50 text-green-400"
                      : t.status === "DOING"
                      ? "bg-yellow-900/50 text-yellow-400"
                      : "bg-gray-800 text-gray-400"
                  }`}
                >
                  {STATUS_ZH[t.status] || t.status}
                </span>
                <span className="text-gray-300 text-sm flex-1 truncate">{t.title}</span>
                <span className="text-gray-600 text-xs">{PRIORITY_ZH[t.priority] || t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusItem({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-gray-800 rounded p-2">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="text-white font-mono">{value}</p>
    </div>
  );
}

function StatBox({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className={`${bg} rounded-lg p-3 text-center`}>
      <p className="text-gray-500 text-xs mb-1">{label}</p>
      <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
    </div>
  );
}
