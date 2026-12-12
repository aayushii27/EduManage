
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";
// GET: Fetch all fee records
export async function GET() {
  try {
    const fees = await prisma.fee.findMany({
      include: {
        student: true
      },
      orderBy: {
        id: "desc"
      }
    });
    const { response } = await requireRole([
  "ADMIN",
  "TEACHER"
]);

if (response) return response;
    return NextResponse.json(fees);
  } catch (error) {
    console.error("Get Fees Error:", error);

    return NextResponse.json(
      { message: "Unable to fetch fee records" },
      { status: 500 }
    );
  }
}

// POST: Add a fee record
export async function POST(request) {
  try {
    const body = await request.json();
    const { response } = await requireRole([
  "ADMIN"
]);

if (response) return response;
    const { studentId, amount, status } = body;

    const parsedStudentId = Number(studentId);
    const parsedAmount = Number(amount);

    const validStatuses = ["Paid", "Pending", "Partial"];

    if (
      !Number.isInteger(parsedStudentId) ||
      parsedStudentId <= 0 ||
      amount === "" ||
      amount === undefined ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      return NextResponse.json(
        { message: "Please provide a valid student and fee amount" },
        { status: 400 }
      );
    }

    const feeStatus = status || "Pending";

    if (!validStatuses.includes(feeStatus)) {
      return NextResponse.json(
        { message: "Invalid payment status" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: {
        id: parsedStudentId
      }
    });

    if (!student) {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 }
      );
    }

    const fee = await prisma.fee.create({
      data: {
        studentId: parsedStudentId,
        amount: parsedAmount,
        status: feeStatus,
        paymentDate:
          feeStatus === "Paid" ? new Date() : null
      },
      include: {
        student: true
      }
    });

    return NextResponse.json(
      {
        message: "Fee record added successfully",
        fee
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Fee Error:", error);

    return NextResponse.json(
      { message: "Unable to add fee record" },
      { status: 500 }
    );
  }
}
