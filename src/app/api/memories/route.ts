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
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const where = q ? { userId, OR: [{ title: { contains: q } }, { content: { contains: q } }] } : { userId };
  const memories = await prisma.memory.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json(memories);
}

export async function POST(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const body = await req.json();
  const mem = await prisma.memory.create({ data: { ...body, userId } });
  return NextResponse.json(mem, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ message: "缺少 id" }, { status: 400 });
  const mem = await prisma.memory.updateMany({ where: { id, userId }, data: updates });
  return NextResponse.json({ updated: mem.count });
}

export async function DELETE(req: NextRequest) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ message: "未登入" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "缺少 id" }, { status: 400 });
  await prisma.memory.deleteMany({ where: { id, userId } });
  return NextResponse.json({ ok: true });
}