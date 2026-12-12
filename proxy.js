
import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "./lib/auth";

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(COOKIE_NAME)?.value;

  const publicPages = ["/login", "/register"];

  const isPublicPage = publicPages.includes(pathname);

  const payload = token ? await verifyToken(token) : null;

  // Allow public pages without authentication.
  if (isPublicPage && !payload) {
    return NextResponse.next();
  }

  // Redirect unauthenticated users to login.
  if (!payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = payload.role;

  // Redirect authenticated users away from login/register.
  if (isPublicPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect home to the dashboard.
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Admin can access every management page.
  if (role === "ADMIN") {
    return NextResponse.next();
  }

  // Teacher permissions.
  const teacherPages = [
    "/dashboard",
    "/students",
    "/attendance",
    "/exams",
    "/teacher-dashboard",
"/teacher-profile"
  ];

  if (role === "TEACHER") {
    const allowed = teacherPages.some(
      (page) =>
        pathname === page || pathname.startsWith(page + "/")
    );

    if (allowed) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Student permissions.
  const studentPages = [
    "/dashboard",
    "/my-attendance",
    "/my-exams",
    "/my-fees"
  ];

  if (role === "STUDENT") {
    const allowed = studentPages.some(
      (page) =>
        pathname === page || pathname.startsWith(page + "/")
    );

    if (allowed) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Reject unknown roles.
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
