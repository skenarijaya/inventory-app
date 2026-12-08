import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { HttpError, requireRole } from "./rbac";

/** Untuk Server Component: cek role, alihkan bila tidak berhak. */
export async function requirePageRole(...roles: Role[]) {
  try {
    return await requireRole(...roles);
  } catch (e) {
    if (e instanceof HttpError) redirect(e.status === 401 ? "/login" : "/?denied=1");
    throw e;
  }
}
