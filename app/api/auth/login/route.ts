import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createToken } from "@/lib/auth";
import { setAuthCookie } from "@/lib/cookies";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Find active user with this email
    const user = await prisma.user.findFirst({
      where: {
        email,
        status: 1, // only active users can log in
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = createToken({
      userId: String(user.id),
      email: user.email,
      name: user.name,
      gender: user.gender,
      civil_status: user.civil_status,
      birthday: user.birthday,
      age: user.age,
      role: user.role ?? "user",
    });

    const res = NextResponse.json({ message: "Login successful" });
    await setAuthCookie(token);

    return res;

  } catch (err) {
    console.error("Login Error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
