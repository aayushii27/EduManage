
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const { user, response } = await requireRole(["STUDENT"]);

    if (response) return response;

    const student = await prisma.student.findUnique({
      where: {
        email: user.email
      },
      include: {
        attendance: {
          orderBy: {
            date: "desc"
          }
        },
        fees: true
      }
    });

    if (!student) {
      return NextResponse.json(
        { message: "No student record is linked to this account." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      student
    });
  } catch (error) {
    console.error("Student Profile Error:", error);

    return NextResponse.json(
      { message: "Unable to load student profile." },
      { status: 500 }
    );
  }
}
