import Link from "next/link";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  categories: { id: string; name: string }[];
  item?: {
    sku: string; name: string; description: string | null; minStock: number; unit: string;
    price: unknown; location: string | null; categoryId: string | null; version: number; quantity: number;
  };
  cancelHref: string;
  submitLabel: string;
};

export function ItemForm({ action, categories, item, cancelHref, submitLabel }: Props) {
  return (
    <form action={action} className="panel grid gap-5 p-6 sm:grid-cols-2">
      {item && <input type="hidden" name="version" value={item.version} />}

      <div>
        <label className="label" htmlFor="sku">SKU</label>
        <input id="sku" name="sku" required className="input" defaultValue={item?.sku} placeholder="MSE-001" />
      </div>
      <div>
        <label className="label" htmlFor="name">Nama item</label>
        <input id="name" name="name" required className="input" defaultValue={item?.name} />
      </div>

      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">Deskripsi</label>
        <textarea id="description" name="description" rows={3} className="input" defaultValue={item?.description ?? ""} />
      </div>

      {!item && (
        <div>
          <label className="label" htmlFor="quantity">Stok awal</label>
          <input id="quantity" name="quantity" type="number" min={0} defaultValue={0} className="input" />
        </div>
      )}
      <div>
        <label className="label" htmlFor="minStock">Batas stok minimum</label>
        <input id="minStock" name="minStock" type="number" min={0} defaultValue={item?.minStock ?? 0} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="unit">Satuan</label>
        <input id="unit" name="unit" required className="input" defaultValue={item?.unit ?? "pcs"} />
      </div>
      <div>
        <label className="label" htmlFor="price">Harga (Rp)</label>
        <input id="price" name="price" type="number" min={0} step="0.01" required className="input"
          defaultValue={item ? Number(item.price) : undefined} />
      </div>
      <div>
        <label className="label" htmlFor="categoryId">Kategori</label>
        <select id="categoryId" name="categoryId" className="input" defaultValue={item?.categoryId ?? ""}>
          <option value="">Tanpa kategori</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="location">Lokasi rak</label>
        <input id="location" name="location" className="input" defaultValue={item?.location ?? ""} placeholder="Gudang A / Rak 3" />
      </div>

      <div className="flex gap-3 sm:col-span-2">
        <button className="btn-primary" type="submit">{submitLabel}</button>
        <Link href={cancelHref} className="btn-ghost">Batal</Link>
      </div>
    </form>
  );
}
