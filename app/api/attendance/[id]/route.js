
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT: Update attendance
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const attendanceId = Number(id);

    if (!Number.isInteger(attendanceId) || attendanceId <= 0) {
      return NextResponse.json(
        { message: "Invalid attendance ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = body;

    const validStatuses = ["Present", "Absent", "Late"];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid attendance status" },
        { status: 400 }
      );
    }

    const existing = await prisma.attendance.findUnique({
      where: { id: attendanceId }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Attendance record not found" },
        { status: 404 }
      );
    }

    const updatedAttendance = await prisma.attendance.update({
      where: { id: attendanceId },
      data: { status },
      include: {
        student: true
      }
    });

    return NextResponse.json({
      message: "Attendance updated successfully",
      attendance: updatedAttendance
    });

  } catch (error) {
    console.error("PUT Attendance Error:", error);

    return NextResponse.json(
      { message: "Unable to update attendance" },
      { status: 500 }
    );
  }
}

// DELETE: Delete attendance record
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const attendanceId = Number(id);

    if (!Number.isInteger(attendanceId) || attendanceId <= 0) {
      return NextResponse.json(
        { message: "Invalid attendance ID" },
        { status: 400 }
      );
    }

    const existing = await prisma.attendance.findUnique({
      where: { id: attendanceId }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Attendance record not found" },
        { status: 404 }
      );
    }

    await prisma.attendance.delete({
      where: { id: attendanceId }
    });

    return NextResponse.json({
      message: "Attendance deleted successfully"
    });

  } catch (error) {
    console.error("DELETE Attendance Error:", error);

    return NextResponse.json(
      { message: "Unable to delete attendance" },
      { status: 500 }
    );
  }
}
