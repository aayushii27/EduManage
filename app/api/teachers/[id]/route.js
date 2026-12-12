
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT: Update teacher
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const teacherId = Number(id);

    if (!Number.isInteger(teacherId) || teacherId <= 0) {
      return NextResponse.json(
        { error: "Invalid teacher ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, email, subject, department } = body;

    if (!name || !email || !subject || !department) {
      return NextResponse.json(
        { error: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const teacher = await prisma.teacher.update({
      where: { id: teacherId },
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        department: department.trim(),
      },
    });

    return NextResponse.json(teacher);
  } catch (error) {
    console.error("PUT teacher error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "This email is already registered" },
        { status: 409 }
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Teacher not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update teacher" },
      { status: 500 }
    );
  }
}

// DELETE: Delete teacher
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const teacherId = Number(id);

    if (!Number.isInteger(teacherId) || teacherId <= 0) {
      return NextResponse.json(
        { error: "Invalid teacher ID" },
        { status: 400 }
      );
    }

    await prisma.teacher.delete({
      where: { id: teacherId },
    });

    return NextResponse.json({
      message: "Teacher deleted successfully",
    });
  } catch (error) {
    console.error("DELETE teacher error:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Teacher not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Failed to delete teacher" },
      { status: 500 }
    );
  }
}
