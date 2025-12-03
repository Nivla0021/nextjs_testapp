import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

function calculateAge(birthday: string) {
  const birth = new Date(birthday);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();

  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, gender, civil_status, birthday, email, password } = body;

    // ─── BACKEND VALIDATION ─────────────────────
    if (!name || !gender || !civil_status || !birthday || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (!email.includes("@")) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Birthday validation
    if (new Date(birthday) > new Date()) {
      return NextResponse.json(
        { error: "Birthday cannot be in the future" },
        { status: 400 }
      );
    }

    const age = calculateAge(birthday);
    if (age < 0 || age > 120) {
      return NextResponse.json({ error: "Invalid age" }, { status: 400 });
    }

    // Check if email exists among ACTIVE users
    const existingUser = await prisma.user.findFirst({
      where: { email, status: 1 },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = await prisma.user.create({
      data: {
        name,
        gender,
        civil_status,
        birthday: new Date(birthday),
        age,
        email,
        password: hashedPassword,
        role: "user",
      },
    });

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: { id: user.id, email: user.email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
