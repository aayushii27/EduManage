
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export async function GET() {
  try {
    const { user, response } = await requireRole([
      "ADMIN",
      "TEACHER",
      "STUDENT",
    ]);

    if (response) return response;

    const where =
      user.role === "ADMIN"
        ? {}
        : user.role === "TEACHER"
        ? { audience: { in: ["ALL", "TEACHER"] } }
        : { audience: { in: ["ALL", "STUDENT"] } };

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      role: user.role,
      notifications,
    });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return NextResponse.json(
      { message: "Unable to fetch notifications." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const body = await request.json();

    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();
    const type = String(body.type || "GENERAL").toUpperCase();
    const audience = String(body.audience || "ALL").toUpperCase();

    const allowedTypes = ["GENERAL", "EXAM", "FEE", "ATTENDANCE"];
    const allowedAudiences = ["ALL", "STUDENT", "TEACHER"];

    if (!title || !message) {
      return NextResponse.json(
        { message: "Title and message are required." },
        { status: 400 }
      );
    }

    if (title.length > 120 || message.length > 2000) {
      return NextResponse.json(
        { message: "Title or message is too long." },
        { status: 400 }
      );
    }

    if (
      !allowedTypes.includes(type) ||
      !allowedAudiences.includes(audience)
    ) {
      return NextResponse.json(
        { message: "Invalid notification type or audience." },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: { title, message, type, audience },
    });

    return NextResponse.json(
      { message: "Notification created successfully.", notification },
      { status: 201 }
    );
  } catch (error) {
    console.error("Notifications POST error:", error);
    return NextResponse.json(
      { message: "Unable to create notification." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "A valid notification ID is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.notification.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Notification not found." },
        { status: 404 }
      );
    }

    await prisma.notification.delete({ where: { id } });

    return NextResponse.json({
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Notifications DELETE error:", error);
    return NextResponse.json(
      { message: "Unable to delete notification." },
      { status: 500 }
    );
  }
}
