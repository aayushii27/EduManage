
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export async function GET() {
  try {
    const { response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const [
      students,
      teachers,
      attendance,
      exams,
      fees
    ] = await Promise.all([
      prisma.student.findMany({
        orderBy: { id: "desc" }
      }),

      prisma.teacher.findMany({
        orderBy: { id: "desc" }
      }),

      prisma.attendance.findMany({
        include: {
          student: {
            select: {
              name: true,
              rollNumber: true
            }
          }
        },
        orderBy: { date: "desc" }
      }),

      prisma.exam.findMany({
        orderBy: { examDate: "desc" }
      }),

      prisma.fee.findMany({
        include: {
          student: {
            select: {
              name: true,
              rollNumber: true
            }
          }
        },
        orderBy: { id: "desc" }
      })
    ]);

    return NextResponse.json({
      students,
      teachers,
      attendance,
      exams,
      fees
    });
  } catch (error) {
    console.error("Reports API error:", error);

    return NextResponse.json(
      { message: "Unable to generate reports." },
      { status: 500 }
    );
  }
}
