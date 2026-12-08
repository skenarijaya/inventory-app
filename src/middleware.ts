// Next.js 16: ganti nama file ini menjadi proxy.ts (logika sama).
import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { resolvePolicy } from "@/lib/policy";

const { auth } = NextAuth(authConfig); // instance edge-safe

const PUBLIC = [/^\/login$/, /^\/api\/auth(\/|$)/];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api");

  if (PUBLIC.some((r) => r.test(pathname))) {
    if (pathname === "/login" && req.auth) {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return NextResponse.next();
  }

  // 1. Autentikasi
  if (!req.auth?.user) {
    return isApi
      ? NextResponse.json({ error: "Unauthenticated" }, { status: 401 })
      : NextResponse.redirect(
          new URL(`/login?callbackUrl=${encodeURIComponent(pathname)}`, req.nextUrl),
        );
  }

  // 2. Otorisasi (deny by default)
  const policy = resolvePolicy(pathname, req.method);
  if (!policy || !policy.roles.includes(req.auth.user.role)) {
    return isApi
      ? NextResponse.json({ error: "Forbidden" }, { status: 403 })
      : NextResponse.redirect(new URL("/?denied=1", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)"],
};
