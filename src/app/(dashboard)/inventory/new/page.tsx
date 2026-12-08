import type { Metadata } from "next";
import { requirePageRole } from "@/lib/page-guard";
import { listCategories } from "@/services/item.service";
import { createItemAction } from "@/actions/items";
import { ItemForm } from "@/components/item-form";
import { Flash } from "@/components/flash";

export const metadata: Metadata = { title: "Tambah item" };

export default async function NewItemPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePageRole("ADMIN");
  const { error } = await searchParams;
  const categories = await listCategories();

  return (
    <div className="grid gap-6">
      <h1>Tambah item</h1>
      <Flash error={error} />
      <ItemForm action={createItemAction} categories={categories} cancelHref="/inventory" submitLabel="Simpan item" />
    </div>
  );
}
