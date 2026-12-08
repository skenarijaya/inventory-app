import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/page-guard";
import { getItem, listCategories } from "@/services/item.service";
import { updateItemAction } from "@/actions/items";
import { ItemForm } from "@/components/item-form";
import { Flash } from "@/components/flash";

export const dynamic = "force-dynamic";

export default async function EditItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePageRole("ADMIN");
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [item, categories] = await Promise.all([getItem(id), listCategories()]);
  if (!item) notFound();

  return (
    <div className="grid gap-6">
      <div>
        <h1>Ubah data item</h1>
        <p className="muted text-sm">Jumlah stok diubah lewat halaman item (Catat perubahan stok), bukan di sini.</p>
      </div>
      <Flash error={error} />
      <ItemForm
        action={updateItemAction.bind(null, item.id)}
        categories={categories}
        item={item}
        cancelHref={`/inventory/${item.id}`}
        submitLabel="Simpan perubahan"
      />
    </div>
  );
}
