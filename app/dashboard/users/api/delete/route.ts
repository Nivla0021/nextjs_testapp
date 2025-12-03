import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { id } = await req.json();

  // Soft delete → do NOT remove user, just set inactive
  const updated = await prisma.user.update({
    where: { id, status: 1 }, // only active users can be deleted
    data: { status: 0 },
  });

  return NextResponse.json({ success: true, user: updated });
}
