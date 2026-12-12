
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";
// GET: Fetch all exams
export async function GET() {
  try {
    const exams = await prisma.exam.findMany({
      orderBy: {
        examDate: "asc"
      }
    });
    const { response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    return NextResponse.json(exams);
  } catch (error) {
    console.error("Get Exams Error:", error);

    return NextResponse.json(
      { message: "Unable to fetch exams" },
      { status: 500 }
    );
  }
}

// POST: Add a new exam
export async function POST(request) {
  try {
    const body = await request.json();
    const { response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    const { name, subject, examDate, totalMarks } = body;

    if (
      !name?.trim() ||
      !subject?.trim() ||
      !examDate ||
      totalMarks === undefined ||
      totalMarks === null
    ) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    const marks = Number(totalMarks);
    const parsedDate = new Date(examDate);

    if (!Number.isFinite(marks) || !Number.isInteger(marks) || marks <= 0) {
      return NextResponse.json(
        { message: "Total marks must be a positive whole number" },
        { status: 400 }
      );
    }

    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { message: "Invalid exam date" },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        name: name.trim(),
        subject: subject.trim(),
        examDate: parsedDate,
        totalMarks: marks
      }
    });

    return NextResponse.json(
      {
        message: "Exam added successfully",
        exam
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Exam Error:", error);

    return NextResponse.json(
      { message: "Unable to add exam" },
      { status: 500 }
    );
  }
}
