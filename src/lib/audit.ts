import type { AuditAction, Prisma, PrismaClient } from "@prisma/client";
import { db } from "./db";

type Client = PrismaClient | Prisma.TransactionClient;

/** Ubah Decimal/Date ke JSON murni agar aman disimpan di kolom Json. */
export function toJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null) return undefined;
  return JSON.parse(JSON.stringify(value));
}

export async function writeAudit(
  input: {
    actorId: string;
    action: AuditAction;
    entity: string;
    entityId?: string;
    before?: unknown;
    after?: unknown;
  },
  client: Client = db,
) {
  await client.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      before: toJson(input.before),
      after: toJson(input.after),
    },
  });
}
