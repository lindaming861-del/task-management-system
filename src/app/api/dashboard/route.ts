import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET 環境變數未設定");

function getUserId(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  try { return (jwt.verify(auth.slice(7), JWT_SECRET) as { id: string }).id; }
  catch { return null; }
}

export async function GET(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });

  const [totalTasks, todoTasks, doingTasks, doneTasks, totalCategories, totalMemories, recentTasks, categoryStats] = await Promise.all([
    prisma.task.count({ where: { userId } }),
    prisma.task.count({ where: { userId, status: "TODO" } }),
    prisma.task.count({ where: { userId, status: "DOING" } }),
    prisma.task.count({ where: { userId, status: "DONE" } }),
    prisma.category.count({ where: { userId } }),
    prisma.memory.count({ where: { userId } }),
    prisma.task.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, take: 5, include: { category: true } }),
    prisma.category.findMany({ where: { userId }, include: { _count: { select: { tasks: true } } } }),
  ]);

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return NextResponse.json({
    stats: { totalTasks, todoTasks, doingTasks, doneTasks, totalCategories, totalMemories, completionRate },
    recentTasks,
    categoryStats,
  });
}
