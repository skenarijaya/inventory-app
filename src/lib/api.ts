import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { HttpError } from "./rbac";

export function errorResponse(e: unknown) {
  if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
  if (e instanceof ZodError) {
    return NextResponse.json(
      { error: "Validasi gagal", issues: e.flatten() },
      { status: 422 },
    );
  }
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return NextResponse.json({ error: "Nilai duplikat" }, { status: 409 });
    if (e.code === "P2025") return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
  }
  console.error(e);
  return NextResponse.json({ error: "Kesalahan server" }, { status: 500 });
}

export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      return errorResponse(e);
    }
  };
}

export async function readJson(req: Request) {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Body JSON tidak valid");
  }
}
