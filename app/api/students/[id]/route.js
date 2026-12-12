
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT: Update student
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { message: "Invalid student ID" },
        { status: 400 }
      );
    }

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

    const student = await prisma.student.update({
      where: { id: studentId },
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

    return NextResponse.json(student);

  } catch (error) {
    console.error("Update student error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Email or roll number already exists" },
        { status: 409 }
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Unable to update student" },
      { status: 500 }
    );
  }
}

// DELETE: Remove student
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { message: "Invalid student ID" },
        { status: 400 }
      );
    }

    await prisma.student.delete({
      where: { id: studentId },
    });

    return NextResponse.json({
      message: "Student deleted successfully",
    });

  } catch (error) {
    console.error("Delete student error:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Unable to delete student" },
      { status: 500 }
    );
  }
}
