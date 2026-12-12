import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export async function GET() {
  try {
    const { response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const [
      totalStudents,
      totalTeachers,
      totalUsers,
      totalExams,
      totalAttendance,
      attendanceGroups,
      totalFees,
      feeGroups
    ] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.user.count(),
      prisma.exam.count(),
      prisma.attendance.count(),
      prisma.attendance.groupBy({
        by: ["status"],
        _count: { status: true }
      }),
      prisma.fee.aggregate({
        _sum: { amount: true },
        _count: { id: true }
      }),
      prisma.fee.groupBy({
        by: ["status"],
        _sum: { amount: true },
        _count: { status: true }
      })
    ]);

    const attendance = {
      Present: 0,
      Absent: 0,
      Late: 0
    };

    attendanceGroups.forEach((item) => {
      const status = String(item.status).toLowerCase();

      if (status === "present") attendance.Present = item._count.status;
      if (status === "absent") attendance.Absent = item._count.status;
      if (status === "late") attendance.Late = item._count.status;
    });

    const fees = {
      Paid: 0,
      Pending: 0,
      Partial: 0
    };

    feeGroups.forEach((item) => {
      const status = String(item.status).toLowerCase();

      if (status === "paid") fees.Paid = Number(item._sum.amount || 0);
      if (status === "pending") fees.Pending = Number(item._sum.amount || 0);
      if (status === "partial") fees.Partial = Number(item._sum.amount || 0);
    });

    return NextResponse.json({
      counts: {
        totalStudents,
        totalTeachers,
        totalUsers,
        totalExams,
        totalAttendance
      },
      attendance,
      attendancePercentage: totalAttendance
        ? Math.round((attendance.Present / totalAttendance) * 100)
        : 0,
      fees: {
        totalRecords: totalFees._count.id,
        totalAmount: Number(totalFees._sum.amount || 0),
        byStatus: fees
      }
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return NextResponse.json(
      { message: "Unable to load dashboard statistics." },
      { status: 500 }
    );
  }
}