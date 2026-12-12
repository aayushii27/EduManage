
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";

export async function getAuthenticatedUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: {
        id: Number(payload.userId)
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    return user || null;
  } catch (error) {
    console.error("Authentication Error:", error);
    return null;
  }
}

export async function requireRole(allowedRoles = []) {
  const user = await getAuthenticatedUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      )
    };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      user: null,
      response: NextResponse.json(
        { message: "Forbidden. You do not have permission." },
        { status: 403 }
      )
    };
  }

  return {
    user,
    response: null
  };
}
