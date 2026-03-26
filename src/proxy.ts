import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = (session?.user as { role?: string })?.role;

  // Redirect ke login jika belum login dan akses halaman protected
  if (!session && (pathname.startsWith("/client") || pathname.startsWith("/admin"))) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Klien tidak boleh akses portal admin
  if (role === "client" && pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/client/dashboard", req.url));
  }

  // Admin tidak boleh akses portal klien
  if (role === "admin" && pathname.startsWith("/client")) {
    return NextResponse.redirect(new URL("/admin/dashboard", req.url));
  }

  // Redirect dari /login ke dashboard jika sudah login
  if (session && pathname === "/login") {
    if (role === "admin") return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    if (role === "client") return NextResponse.redirect(new URL("/client/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/client/:path*", "/admin/:path*", "/login"],
};
