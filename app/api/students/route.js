
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

// GET: Fetch all students
export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    const { user, response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    return NextResponse.json(students);
  } catch (error) {
    console.error("Fetch students error:", error);

    return NextResponse.json(
      { message: "Unable to fetch students" },
      { status: 500 }
    );
  }
}

// POST: Add a new student
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      phone,
      course,
      department,
      year,
      rollNumber,
    } = body;
    const { response } = await requireRole([
  "ADMIN"
]);

if (response) return response;
    if (
      !name ||
      !email ||
      !course ||
      !department ||
      !rollNumber ||
      year === undefined ||
      year === null
    ) {
      return NextResponse.json(
        { message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const student = await prisma.student.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        phone: phone ? String(phone).trim() : null,
        course: String(course).trim(),
        department: String(department).trim(),
        year: Number(year),
        rollNumber: String(rollNumber).trim(),
      },
    });

    return NextResponse.json(student, { status: 201 });

  } catch (error) {
    console.error("Add student error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Email or roll number already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to add student" },
      { status: 500 }
    );
  }
}
