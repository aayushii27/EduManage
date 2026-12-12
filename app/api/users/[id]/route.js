
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

const validRoles = ["ADMIN", "TEACHER", "STUDENT"];

export async function PUT(request, { params }) {
  try {
    const { user: admin, response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const { id } = await params;
    const userId = Number(id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const data = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { message: "Name cannot be empty." },
          { status: 400 }
        );
      }
      data.name = name;
    }

    if (body.email !== undefined) {
      const email = String(body.email).trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { message: "Enter a valid email address." },
          { status: 400 }
        );
      }

      const duplicate = await prisma.user.findUnique({
        where: { email }
      });

      if (duplicate && duplicate.id !== userId) {
        return NextResponse.json(
          { message: "Email is already in use." },
          { status: 409 }
        );
      }

      data.email = email;
    }

    if (body.role !== undefined) {
      const role = String(body.role).toUpperCase();

      if (!validRoles.includes(role)) {
        return NextResponse.json(
          { message: "Invalid role." },
          { status: 400 }
        );
      }

      if (existing.id === admin.id && role !== "ADMIN") {
        return NextResponse.json(
          { message: "You cannot remove your own Admin role." },
          { status: 403 }
        );
      }

      if (existing.role === "ADMIN" && role !== "ADMIN") {
        const adminCount = await prisma.user.count({
          where: { role: "ADMIN" }
        });

        if (adminCount <= 1) {
          return NextResponse.json(
            { message: "You cannot demote the last Admin." },
            { status: 400 }
          );
        }
      }

      data.role = role;
    }

    if (body.password !== undefined && body.password !== "") {
      const password = String(body.password);

      if (password.length < 8) {
        return NextResponse.json(
          { message: "Password must contain at least 8 characters." },
          { status: 400 }
        );
      }

      data.password = await bcrypt.hash(password, 12);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "No changes provided." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      message: "User updated successfully.",
      user: updated
    });
  } catch (error) {
    console.error("User PUT error:", error);
    return NextResponse.json(
      { message: "Unable to update user." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { user: admin, response } = await requireRole(["ADMIN"]);
    if (response) return response;

    const { id } = await params;
    const userId = Number(id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 }
      );
    }

    if (userId === admin.id) {
      return NextResponse.json(
        { message: "You cannot delete your own account." },
        { status: 403 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (existing.role === "ADMIN") {
      const adminCount = await prisma.user.count({
        where: { role: "ADMIN" }
      });

      if (adminCount <= 1) {
        return NextResponse.json(
          { message: "You cannot delete the last Admin." },
          { status: 400 }
        );
      }
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    return NextResponse.json({
      message: "User deleted successfully."
    });
  } catch (error) {
    console.error("User DELETE error:", error);
    return NextResponse.json(
      { message: "Unable to delete user." },
      { status: 500 }
    );
  }
}
