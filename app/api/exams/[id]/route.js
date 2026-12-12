
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT: Update exam
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const examId = Number(id);

    if (!Number.isInteger(examId) || examId <= 0) {
      return NextResponse.json(
        { message: "Invalid exam ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, subject, examDate, totalMarks } = body;

    const existingExam = await prisma.exam.findUnique({
      where: { id: examId }
    });

    if (!existingExam) {
      return NextResponse.json(
        { message: "Exam not found" },
        { status: 404 }
      );
    }

    const updateData = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return NextResponse.json(
          { message: "Exam name cannot be empty" },
          { status: 400 }
        );
      }
      updateData.name = name.trim();
    }

    if (subject !== undefined) {
      if (!subject.trim()) {
        return NextResponse.json(
          { message: "Subject cannot be empty" },
          { status: 400 }
        );
      }
      updateData.subject = subject.trim();
    }

    if (examDate !== undefined) {
      const parsedDate = new Date(examDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { message: "Invalid exam date" },
          { status: 400 }
        );
      }

      updateData.examDate = parsedDate;
    }

    if (totalMarks !== undefined) {
      const marks = Number(totalMarks);

      if (!Number.isInteger(marks) || marks <= 0) {
        return NextResponse.json(
          { message: "Total marks must be a positive whole number" },
          { status: 400 }
        );
      }

      updateData.totalMarks = marks;
    }

    const updatedExam = await prisma.exam.update({
      where: { id: examId },
      data: updateData
    });

    return NextResponse.json({
      message: "Exam updated successfully",
      exam: updatedExam
    });
  } catch (error) {
    console.error("Update Exam Error:", error);

    return NextResponse.json(
      { message: "Unable to update exam" },
      { status: 500 }
    );
  }
}

// DELETE: Delete exam
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const examId = Number(id);

    if (!Number.isInteger(examId) || examId <= 0) {
      return NextResponse.json(
        { message: "Invalid exam ID" },
        { status: 400 }
      );
    }

    const existingExam = await prisma.exam.findUnique({
      where: { id: examId }
    });

    if (!existingExam) {
      return NextResponse.json(
        { message: "Exam not found" },
        { status: 404 }
      );
    }

    await prisma.exam.delete({
      where: { id: examId }
    });

    return NextResponse.json({
      message: "Exam deleted successfully"
    });
  } catch (error) {
    console.error("Delete Exam Error:", error);

    return NextResponse.json(
      { message: "Unable to delete exam" },
      { status: 500 }
    );
  }
}
