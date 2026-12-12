
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

// GET: Fetch attendance records
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const { response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    const date = searchParams.get("date");
    const studentId = searchParams.get("studentId");

    const where = {};

    if (date) {
      const selectedDate = new Date(`${date}T00:00:00.000Z`);
      const nextDate = new Date(selectedDate);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);

      where.date = {
        gte: selectedDate,
        lt: nextDate,
      };
    }

    if (studentId) {
      where.studentId = Number(studentId);
    }

    const attendance = await prisma.attendance.findMany({
      where,
      include: {
        student: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json(attendance);

  } catch (error) {
    console.error("GET Attendance Error:", error);

    return NextResponse.json(
      { message: "Unable to fetch attendance records" },
      { status: 500 }
    );
  }
}

// POST: Mark attendance
export async function POST(request) {
  try {
    const body = await request.json();
    const { response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    const { studentId, date, status } = body;

    if (!studentId || !date || !status) {
      return NextResponse.json(
        { message: "Student, date and status are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["Present", "Absent", "Late"];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid attendance status" },
        { status: 400 }
      );
    }

    const parsedStudentId = Number(studentId);

    if (!Number.isInteger(parsedStudentId) || parsedStudentId <= 0) {
      return NextResponse.json(
        { message: "Invalid student ID" },
        { status: 400 }
      );
    }

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return NextResponse.json(
        { message: "Invalid attendance date" },
        { status: 400 }
      );
    }

    const attendanceDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(attendanceDate.getTime()) ||
      attendanceDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { message: "Invalid attendance date" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: parsedStudentId },
    });

    if (!student) {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 }
      );
    }

    const attendance = await prisma.attendance.create({
      data: {
        studentId: parsedStudentId,
        date: attendanceDate,
        status,
      },
      include: {
        student: true,
      },
    });

    return NextResponse.json(
      {
        message: "Attendance marked successfully",
        attendance,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST Attendance Error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Attendance already marked for this student on this date" },
        { status: 409 }
      );
    }

    if (error.code === "P2003" || error.code === "P2025") {
      return NextResponse.json(
        { message: "Student record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Unable to mark attendance" },
      { status: 500 }
    );
  }
}
