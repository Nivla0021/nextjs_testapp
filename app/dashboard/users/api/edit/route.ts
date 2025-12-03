import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, email } = body;

    // 1. Get existing active record
    const existingUser = await prisma.user.findFirst({
      where: { id, status: 1 },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existingBirthdayISO = existingUser.birthday
      ? existingUser.birthday.toISOString().split("T")[0]
      : null;

    const bodyBirthdayISO = body.birthday
      ? new Date(body.birthday).toISOString().split("T")[0]
      : null;

    const isUnchanged =
      existingUser.name === body.name &&
      existingUser.email === body.email &&
      existingUser.gender === body.gender &&
      existingUser.civil_status === body.civil_status &&
      existingBirthdayISO === bodyBirthdayISO &&
      existingUser.age === body.age;

    if (isUnchanged) {
      return NextResponse.json(
        { message: "No changes detected", unchanged: true },
        { status: 200 }
      );
    }


    // 2. Check email conflict
    const emailConflict = await prisma.user.findFirst({
      where: {
        email,
        status: 1,
        NOT: { id },
      },
    });

    if (emailConflict) {
      return NextResponse.json(
        { error: "Email already used by another active user." },
        { status: 400 }
      );
    }

    // 3. Archive the old version
    await prisma.user.update({
      where: { id: existingUser.id },
      data: { status: 0 },
    });

    // 4. Insert updated version (copy ALL fields)
    const newRecord = await prisma.user.create({
      data: {
        name,
        email,
        password: existingUser.password,
        role: existingUser.role,
        status: 1, // active

        // Copy optional fields
        gender: existingUser.gender,
        civil_status: existingUser.civil_status,
        birthday: existingUser.birthday,
        age: existingUser.age,

        // Preserve original creation date
        createdAt: existingUser.createdAt,

        // `@updatedAt` will auto-update, so DO NOT manually set modifiedAt
      },
    });

    return NextResponse.json({
      success: true,
      oldId: existingUser.id,
      newUser: newRecord
    });

  } catch (error) {
    console.error("❌ UPDATE ERROR:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
