
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT: Update fee record
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const feeId = Number(id);

    if (!Number.isInteger(feeId) || feeId <= 0) {
      return NextResponse.json(
        { message: "Invalid fee ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { amount, status } = body;

    const existingFee = await prisma.fee.findUnique({
      where: { id: feeId }
    });

    if (!existingFee) {
      return NextResponse.json(
        { message: "Fee record not found" },
        { status: 404 }
      );
    }

    const updateData = {};

    if (amount !== undefined) {
      const parsedAmount = Number(amount);

      if (
        amount === "" ||
        !Number.isFinite(parsedAmount) ||
        parsedAmount <= 0
      ) {
        return NextResponse.json(
          { message: "Please enter a valid fee amount" },
          { status: 400 }
        );
      }

      updateData.amount = parsedAmount;
    }

    if (status !== undefined) {
      const validStatuses = ["Paid", "Pending", "Partial"];

      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { message: "Invalid payment status" },
          { status: 400 }
        );
      }

      updateData.status = status;

      updateData.paymentDate =
        status === "Paid"
          ? existingFee.paymentDate || new Date()
          : null;
    }

    const updatedFee = await prisma.fee.update({
      where: { id: feeId },
      data: updateData,
      include: {
        student: true
      }
    });

    return NextResponse.json({
      message: "Fee record updated successfully",
      fee: updatedFee
    });
  } catch (error) {
    console.error("Update Fee Error:", error);

    return NextResponse.json(
      { message: "Unable to update fee record" },
      { status: 500 }
    );
  }
}

// DELETE: Delete fee record
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const feeId = Number(id);

    if (!Number.isInteger(feeId) || feeId <= 0) {
      return NextResponse.json(
        { message: "Invalid fee ID" },
        { status: 400 }
      );
    }

    const existingFee = await prisma.fee.findUnique({
      where: { id: feeId }
    });

    if (!existingFee) {
      return NextResponse.json(
        { message: "Fee record not found" },
        { status: 404 }
      );
    }

    await prisma.fee.delete({
      where: { id: feeId }
    });

    return NextResponse.json({
      message: "Fee record deleted successfully"
    });
  } catch (error) {
    console.error("Delete Fee Error:", error);

    return NextResponse.json(
      { message: "Unable to delete fee record" },
      { status: 500 }
    );
  }
}
