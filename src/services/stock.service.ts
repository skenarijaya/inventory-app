import { db } from "@/lib/db";
import { HttpError, type Actor } from "@/lib/rbac";
import type { StockInput } from "@/schemas/stock";

export async function applyStockMovement(actor: Actor, itemId: string, input: StockInput) {
  // ADJUSTMENT (koreksi bertanda +/-) hanya untuk Admin. Ditegakkan di server.
  if (input.type === "ADJUSTMENT" && actor.role !== "ADMIN") {
    throw new HttpError(403, "Hanya Admin yang boleh melakukan penyesuaian stok");
  }

  const delta = input.type === "OUT" ? -input.amount : input.amount;

  return db.$transaction(async (tx) => {
    // Atomik: pengurangan hanya berhasil jika stok cukup, aman dari race condition
    const updated = await tx.item.updateMany({
      where: {
        id: itemId,
        deletedAt: null,
        ...(delta < 0 ? { quantity: { gte: Math.abs(delta) } } : {}),
      },
      data: { quantity: { increment: delta } },
    });
    if (updated.count === 0) throw new HttpError(409, "Stok tidak cukup atau item tidak ditemukan");

    const item = await tx.item.findUniqueOrThrow({
      where: { id: itemId },
      select: { quantity: true },
    });

    const movement = await tx.stockMovement.create({
      data: {
        itemId,
        userId: actor.id,
        type: input.type,
        delta,
        quantityAfter: item.quantity,
        reason: input.reason,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "STOCK_CHANGE",
        entity: "Item",
        entityId: itemId,
        after: { type: input.type, delta, quantityAfter: item.quantity },
      },
    });

    return movement;
  });
}
