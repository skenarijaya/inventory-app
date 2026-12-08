import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { HttpError, type Actor } from "@/lib/rbac";
import type { CreateUserInput, UpdateUserInput } from "@/schemas/user";

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const; // passwordHash TIDAK pernah dipilih

export async function listUsers() {
  return db.user.findMany({ select: userSelect, orderBy: { createdAt: "asc" } });
}

export async function createUser(actor: Actor, input: CreateUserInput) {
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash: await bcrypt.hash(input.password, 12),
    },
    select: userSelect,
  });
  await writeAudit({ actorId: actor.id, action: "CREATE", entity: "User", entityId: user.id, after: user });
  return user;
}

export async function updateUser(actor: Actor, id: string, input: UpdateUserInput) {
  const before = await db.user.findUnique({ where: { id }, select: userSelect });
  if (!before) throw new HttpError(404, "Pengguna tidak ditemukan");

  const demoting = input.role !== undefined && input.role !== before.role && before.role === "ADMIN";
  const deactivating = input.isActive === false && before.isActive;

  if (actor.id === id && (input.role !== undefined && input.role !== before.role || deactivating)) {
    throw new HttpError(400, "Anda tidak bisa mengubah role atau menonaktifkan akun sendiri");
  }

  if (before.role === "ADMIN" && before.isActive && (demoting || deactivating)) {
    const others = await db.user.count({
      where: { role: "ADMIN", isActive: true, id: { not: id } },
    });
    if (others === 0) throw new HttpError(400, "Tidak boleh menghapus Admin aktif terakhir");
  }

  const { password, ...rest } = input;
  const after = await db.user.update({
    where: { id },
    data: { ...rest, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) },
    select: userSelect,
  });

  const action = deactivating ? "USER_DEACTIVATE" : demoting || input.role !== undefined && input.role !== before.role ? "ROLE_CHANGE" : "UPDATE";
  await writeAudit({
    actorId: actor.id,
    action,
    entity: "User",
    entityId: id,
    before,
    after: password ? { ...after, passwordChanged: true } : after,
  });
  return after;
}

export async function listAuditLogs(opts: { page: number; pageSize: number; entity?: string; actorId?: string }) {
  const where = {
    ...(opts.entity ? { entity: opts.entity } : {}),
    ...(opts.actorId ? { actorId: opts.actorId } : {}),
  };
  const [total, data] = await db.$transaction([
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (opts.page - 1) * opts.pageSize,
      take: opts.pageSize,
      include: { actor: { select: { name: true, email: true } } },
    }),
  ]);
  return { data, meta: { page: opts.page, pageSize: opts.pageSize, total } };
}
