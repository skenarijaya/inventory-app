"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/rbac";
import { createItemSchema, updateItemSchema } from "@/schemas/item";
import { stockMovementSchema } from "@/schemas/stock";
import { createItem, deleteItem, updateItem } from "@/services/item.service";
import { applyStockMovement } from "@/services/stock.service";
import { formObject, guard, withMessage } from "./util";

export async function createItemAction(formData: FormData) {
  const item = await guard(async () => {
    const actor = await requireRole("ADMIN");
    return createItem(actor, createItemSchema.parse(formObject(formData)));
  }, "/inventory/new");
  revalidatePath("/inventory");
  redirect(withMessage(`/inventory/${item.id}`, "ok", "Item dibuat"));
}

export async function updateItemAction(id: string, formData: FormData) {
  const back = `/inventory/${id}/edit`;
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    return updateItem(actor, id, updateItemSchema.parse(formObject(formData)));
  }, back);
  revalidatePath("/inventory");
  redirect(withMessage(`/inventory/${id}`, "ok", "Perubahan disimpan"));
}

export async function deleteItemAction(id: string) {
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    await deleteItem(actor, id);
  }, `/inventory/${id}`);
  revalidatePath("/inventory");
  redirect(withMessage("/inventory", "ok", "Item dihapus"));
}

export async function stockAction(id: string, formData: FormData) {
  const back = `/inventory/${id}`;
  await guard(async () => {
    const actor = await requireRole("ADMIN", "USER");
    return applyStockMovement(actor, id, stockMovementSchema.parse(formObject(formData)));
  }, back);
  revalidatePath("/inventory");
  redirect(withMessage(back, "ok", "Stok diperbarui"));
}
