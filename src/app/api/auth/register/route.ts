import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json({ message: "請填寫 Email 和密碼" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ message: "此 Email 已被註冊" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, name: name || email.split("@")[0] },
    });

    const { password: _, ...safe } = user;
    return NextResponse.json(safe, { status: 201 });
  } catch (e) {
    console.error("register error:", e);
    return NextResponse.json({ message: "注册失敗" }, { status: 500 });
  }
}