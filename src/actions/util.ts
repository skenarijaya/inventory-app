import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { HttpError } from "@/lib/rbac";

export function withMessage(path: string, key: "error" | "ok", message: string) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(message)}`;
}

/** Jalankan aksi; bila gagal, kembali ke halaman asal dengan pesan error. */
export async function guard<T>(fn: () => Promise<T>, backTo: string): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof HttpError) redirect(withMessage(backTo, "error", e.message));
    if (e instanceof ZodError) {
      const i = e.issues[0];
      redirect(withMessage(backTo, "error", `${i.path.join(".") || "Input"}: ${i.message}`));
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      redirect(withMessage(backTo, "error", "Data duplikat (SKU atau email sudah dipakai)"));
    }
    throw e;
  }
}

export const formObject = (fd: FormData) => Object.fromEntries(fd.entries());
