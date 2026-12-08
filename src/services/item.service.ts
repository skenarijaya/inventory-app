import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { HttpError, type Actor } from "@/lib/rbac";
import type { CreateItemInput, ListQuery, UpdateItemInput } from "@/schemas/item";

const itemSelect = {
  id: true,
  sku: true,
  name: true,
  description: true,
  quantity: true,
  minStock: true,
  unit: true,
  price: true,
  location: true,
  version: true,
  createdAt: true,
  updatedAt: true,
  categoryId: true,
  category: { select: { id: true, name: true } },
} satisfies Prisma.ItemSelect;

export async function listItems(q: ListQuery) {
  const where: Prisma.ItemWhereInput = { deletedAt: null };

  if (q.q) {
    where.OR = [
      { name: { contains: q.q, mode: "insensitive" } },
      { sku: { contains: q.q, mode: "insensitive" } },
    ];
  }
  if (q.categoryId) where.categoryId = q.categoryId;
  if (q.lowStock) {
    const rows = await db.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Item" WHERE "deletedAt" IS NULL AND quantity <= "minStock"`;
    where.id = { in: rows.map((r) => r.id) };
  }

  const [field, dir] = q.sort.split(":") as [string, "asc" | "desc"];
  const [total, data] = await db.$transaction([
    db.item.count({ where }),
    db.item.findMany({
      where,
      select: itemSelect,
      orderBy: { [field]: dir },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
  ]);

  return { data, meta: { page: q.page, pageSize: q.pageSize, total } };
}

export async function getItem(id: string) {
  return db.item.findFirst({
    where: { id, deletedAt: null },
    select: {
      ...itemSelect,
      movements: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          type: true,
          delta: true,
          quantityAfter: true,
          reason: true,
          createdAt: true,
          user: { select: { name: true } },
        },
      },
    },
  });
}

export async function createItem(actor: Actor, input: CreateItemInput) {
  return db.$transaction(async (tx) => {
    const item = await tx.item.create({
      data: {
        sku: input.sku,
        name: input.name,
        description: input.description ?? null,
        quantity: input.quantity,
        minStock: input.minStock,
        unit: input.unit,
        price: input.price,
        location: input.location ?? null,
        categoryId: input.categoryId ?? null,
      },
      select: itemSelect,
    });

    if (item.quantity > 0) {
      await tx.stockMovement.create({
        data: {
          itemId: item.id,
          userId: actor.id,
          type: "ADJUSTMENT",
          delta: item.quantity,
          quantityAfter: item.quantity,
          reason: "Stok awal",
        },
      });
    }

    await writeAudit({ actorId: actor.id, action: "CREATE", entity: "Item", entityId: item.id, after: item }, tx);
    return item;
  });
}

export async function updateItem(actor: Actor, id: string, input: UpdateItemInput) {
  const { version, ...fields } = input;

  return db.$transaction(async (tx) => {
    const before = await tx.item.findFirst({ where: { id, deletedAt: null }, select: itemSelect });
    if (!before) throw new HttpError(404, "Item tidak ditemukan");

    // Optimistic locking: gagal bila ada Admin lain yang sudah mengubahnya
    const res = await tx.item.updateMany({
      where: { id, version, deletedAt: null },
      data: { ...fields, version: { increment: 1 } },
    });
    if (res.count === 0) {
      throw new HttpError(409, "Data sudah diubah pihak lain. Muat ulang lalu coba lagi.");
    }

    const after = await tx.item.findUniqueOrThrow({ where: { id }, select: itemSelect });
    await writeAudit({ actorId: actor.id, action: "UPDATE", entity: "Item", entityId: id, before, after }, tx);
    return after;
  });
}

export async function deleteItem(actor: Actor, id: string) {
  return db.$transaction(async (tx) => {
    const before = await tx.item.findFirst({ where: { id, deletedAt: null }, select: itemSelect });
    if (!before) throw new HttpError(404, "Item tidak ditemukan");

    await tx.item.update({ where: { id }, data: { deletedAt: new Date(), version: { increment: 1 } } });
    await writeAudit({ actorId: actor.id, action: "DELETE", entity: "Item", entityId: id, before }, tx);
  });
}

export async function listCategories() {
  return db.category.findMany({ orderBy: { name: "asc" } });
}

export async function dashboardStats() {
  const [totalItems, units, low, recent] = await Promise.all([
    db.item.count({ where: { deletedAt: null } }),
    db.item.aggregate({ where: { deletedAt: null }, _sum: { quantity: true } }),
    db.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count FROM "Item" WHERE "deletedAt" IS NULL AND quantity <= "minStock"`,
    db.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        type: true,
        delta: true,
        createdAt: true,
        item: { select: { id: true, name: true, unit: true } },
        user: { select: { name: true } },
      },
    }),
  ]);

  return {
    totalItems,
    totalUnits: units._sum.quantity ?? 0,
    lowStock: Number(low[0]?.count ?? 0),
    recent,
  };
}
