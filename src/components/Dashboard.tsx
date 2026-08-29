"use client";
import { useState, useEffect } from "react";
import { CheckCircle, Clock, PlayCircle, Archive, Tag, Brain, TrendingUp, Plus, Search, Trash2, Edit3, BarChart3, Layers, FileText } from "lucide-react";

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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
        <span className="ml-3 text-gray-400">載入中...</span>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-4">
      {/* 統計卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Layers className="w-5 h-5" />} label="總任務" value={stats.totalTasks} color="text-blue-400" bg="bg-blue-900/30" />
        <StatCard icon={<Clock className="w-5 h-5" />} label="待辦" value={stats.todoTasks} color="text-gray-300" bg="bg-gray-800" />
        <StatCard icon={<PlayCircle className="w-5 h-5" />} label="進行中" value={stats.doingTasks} color="text-yellow-400" bg="bg-yellow-900/30" />
        <StatCard icon={<CheckCircle className="w-5 h-5" />} label="已完成" value={stats.doneTasks} color="text-green-400" bg="bg-green-900/30" />
      </div>

      {/* 完成率 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-5">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-gray-400 text-sm">完成進度</span>
          </div>
          <span className="text-green-400 font-mono font-bold">{stats.completionRate}%</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${stats.completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* 分類統計 */}
      {categoryStats.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-green-400" />
            <h3 className="font-bold text-gray-300">分類統計</h3>
          </div>
          <div className="space-y-2">
            {categoryStats.map((c: CategoryStat) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: c.color }}></span>
                <span className="text-sm text-gray-300 flex-1">{c.name}</span>
                <span className="text-xs text-gray-500 font-mono">{c._count.tasks} 個任務</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 最近任務 */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-5">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-4 h-4 text-green-400" />
          <h3 className="font-bold text-gray-300">最近更新</h3>
        </div>
        {recentTasks.length === 0 ? (
          <p className="text-gray-600 text-sm">還沒有任務</p>
        ) : (
          <div className="space-y-2">
            {recentTasks.map((t: Task) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                <StatusIcon status={t.status} />
                <span className="text-sm text-gray-300 flex-1 truncate">{t.title}</span>
                <span className="text-xs text-gray-500">{PRIORITY_ZH[t.priority] || t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "DONE") return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
  if (status === "DOING") return <PlayCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />;
  return <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />;
}

function StatCard({ icon, label, value, color, bg }: { icon: React.ReactNode; label: string; value: number; color: string; bg: string }) {
  return (
    <div className={`${bg} rounded-lg p-4 flex items-center gap-3`}>
      <div className={`${color}`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
      </div>
    </div>
  );
}
