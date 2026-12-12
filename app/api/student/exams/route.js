import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export async function GET() {
  try {
    const { response } = await requireRole(["STUDENT"]);
    if (response) return response;

    const exams = await prisma.exam.findMany({
      orderBy: { examDate: "asc" },
      select: {
        id: true,
        name: true,
        subject: true,
        examDate: true,
        totalMarks: true
      }
    });

    return NextResponse.json(exams);
  } catch (error) {
    console.error("Student exams error:", error);
    return NextResponse.json(
      { message: "Unable to load exams." },
      { status: 500 }
    );
  }
}