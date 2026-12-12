import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export async function GET() {
  try {
    const { user, response } = await requireRole(["TEACHER"]);
    if (response) return response;

    const teacher = await prisma.teacher.findUnique({
      where: { email: user.email },
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        department: true,
        createdAt: true
      }
    });

    if (!teacher) {
      return NextResponse.json(
        { message: "No teacher profile found for this account. Please contact Admin." },
        { status: 404 }
      );
    }

    return NextResponse.json({ teacher });
  } catch (error) {
    console.error("Teacher profile API error:", error);
    return NextResponse.json(
      { message: "Unable to load teacher profile." },
      { status: 500 }
    );
  }
}