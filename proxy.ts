import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export default function proxy(request: Request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // Extract cookies manually (Proxy API has no req.cookies)
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((c) => c.split("="))
  );

  const token = cookies.token;
  const user = token ? verifyToken(token) : null;

  // ======================================================
  // 1️⃣ Restrict LOGIN & REGISTER when user is already logged in
  // ======================================================
  if (user && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ======================================================
  // 2️⃣ Protect DASHBOARD (requires valid token)
  // ======================================================
  if (pathname.startsWith("/dashboard")) {
    if (!token || !user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

// Apply proxy to these routes
export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
  ],
};
