// Edge-safe: hanya tipe, tanpa impor runtime Prisma.
import type { Role } from "@prisma/client";

export type Policy = { pattern: RegExp; methods?: string[]; roles: Role[] };

/** Urutan penting: aturan pertama yang cocok dipakai. Tidak cocok = ditolak. */
export const ROUTE_POLICIES: Policy[] = [
  // Area khusus Admin
  { pattern: /^\/admin(\/|$)/, roles: ["ADMIN"] },
  { pattern: /^\/api\/admin(\/|$)/, roles: ["ADMIN"] },
  { pattern: /^\/inventory\/new$/, roles: ["ADMIN"] },
  { pattern: /^\/inventory\/[^/]+\/edit$/, roles: ["ADMIN"] },

  // Update stok: Admin + User
  { pattern: /^\/api\/items\/[^/]+\/stock$/, methods: ["POST"], roles: ["ADMIN", "USER"] },

  // Mutasi item & kategori: Admin saja
  { pattern: /^\/api\/items(\/[^/]+)?$/, methods: ["POST", "PATCH", "PUT", "DELETE"], roles: ["ADMIN"] },
  { pattern: /^\/api\/categories$/, methods: ["POST", "PATCH", "PUT", "DELETE"], roles: ["ADMIN"] },

  // Baca: Admin + User
  { pattern: /^\/api\/(items|categories)(\/|$)/, methods: ["GET"], roles: ["ADMIN", "USER"] },

  // Halaman dashboard & inventaris (server action juga lewat POST ke halaman;
  // otorisasi sebenarnya tetap diperiksa lagi di requireRole())
  { pattern: /^\/(inventory(\/.*)?)?$/, roles: ["ADMIN", "USER"] },
];

export function resolvePolicy(path: string, method: string) {
  return ROUTE_POLICIES.find(
    (p) => p.pattern.test(path) && (!p.methods || p.methods.includes(method)),
  );
}
