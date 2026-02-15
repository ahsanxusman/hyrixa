import { NextResponse } from "next/server";
import { auth } from "./auth";

const publicRoutes = [
  "/",
  "/auth/signin",
  "/auth/signup",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/error",
  "/terms",
  "/privacy",
];

const authRoutes = ["/auth/signin", "/auth/signup", "/auth/forgot-password"];

export default auth((req: { auth?: any; nextUrl?: any }) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isPublicRoute = publicRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  );

  // Redirect logged-in users away from auth pages
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Redirect non-logged-in users to signin
  if (!isPublicRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/auth/signin", nextUrl));
  }

  // Check email verification for protected routes
  if (isLoggedIn && !isPublicRoute && req.auth?.user) {
    if (
      !req.auth.user.emailVerified &&
      !nextUrl.pathname.startsWith("/auth/verify-email")
    ) {
      return NextResponse.redirect(new URL("/auth/verify-email", nextUrl));
    }
  }

  // Role-based access control
  if (isLoggedIn && nextUrl.pathname.startsWith("/admin") && req.auth?.user) {
    if (req.auth.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  return NextResponse.next();
}) as any; // Type assertion to avoid middleware typing issues

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
