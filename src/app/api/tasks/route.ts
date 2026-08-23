import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "task-management-secret-key";

function getUserId(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  try { return (jwt.verify(auth.slice(7), JWT_SECRET) as { id: string }).id; }
  catch { return null; }
}

export async function GET(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const tasks = await prisma.task.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const body = await req.json();
  const task = await prisma.task.create({
    data: { ...body, userId },
    include: { category: true },
  });
  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const body = await req.json();
  const { id, ...updates } = body;
  const task = await prisma.task.updateMany({
    where: { id, userId },
    data: updates,
  });
  return NextResponse.json({ updated: task.count });
}