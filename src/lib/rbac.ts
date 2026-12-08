import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export { ROUTE_POLICIES, resolvePolicy } from "./policy";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type Actor = { id: string; role: Role; email: string; name: string };

/**
 * Lapis pertahanan ke-2: dipanggil di SETIAP route handler / server action.
 * Role & status aktif dibaca ulang dari DB, jadi perubahan role atau
 * penonaktifan akun langsung berlaku tanpa menunggu JWT kedaluwarsa.
 */
export async function requireRole(...roles: Role[]): Promise<Actor> {
  const session = await auth();
  if (!session?.user?.id) throw new HttpError(401, "Belum login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, isActive: true, email: true, name: true },
  });
  if (!user || !user.isActive) throw new HttpError(401, "Akun tidak aktif");
  if (!roles.includes(user.role)) throw new HttpError(403, "Tidak punya akses");

  return { id: user.id, role: user.role, email: user.email, name: user.name };
}
