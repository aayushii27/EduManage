
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

// GET: Fetch all teachers
export async function GET() {
  try {
    const teachers = await prisma.teacher.findMany({
      orderBy: { createdAt: "desc" },
    });
    const { response } = await requireRole(["ADMIN"]);

if (response) return response;
    return NextResponse.json(teachers);
  } catch (error) {
    console.error("GET teachers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch teachers" },
      { status: 500 }
    );
  }
}

// POST: Add a new teacher
export async function POST(request) {
  try {
    const body = await request.json();
    const { response } = await requireRole(["ADMIN"]);

if (response) return response;
    const { name, email, subject, department } = body;

    if (!name || !email || !subject || !department) {
      return NextResponse.json(
        { error: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const teacher = await prisma.teacher.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        department: department.trim(),
      },
    });

    return NextResponse.json(teacher, { status: 201 });
  } catch (error) {
    console.error("POST teacher error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "This email is already registered" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to add teacher" },
      { status: 500 }
    );
  }
}
