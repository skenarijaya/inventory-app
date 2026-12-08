import type { Metadata } from "next";
import Link from "next/link";
import { requirePageRole } from "@/lib/page-guard";
import { listItems, listCategories } from "@/services/item.service";
import { listQuerySchema } from "@/schemas/item";
import { rupiah } from "@/lib/format";
import { Flash } from "@/components/flash";

export const metadata: Metadata = { title: "Inventaris" };
export const dynamic = "force-dynamic";

type SP = Record<string, string | undefined>;

export default async function InventoryPage({ searchParams }: { searchParams: Promise<SP> }) {
  const actor = await requirePageRole("ADMIN", "USER");
  const sp = await searchParams;

  const parsed = listQuerySchema.safeParse({
    q: sp.q || undefined,
    categoryId: sp.categoryId || undefined,
    lowStock: sp.lowStock === "true" ? "true" : undefined,
    page: sp.page,
    sort: sp.sort,
  });
  const query = parsed.success ? parsed.data : listQuerySchema.parse({});

  const [{ data, meta }, categories] = await Promise.all([listItems(query), listCategories()]);
  const pages = Math.max(1, Math.ceil(meta.total / meta.pageSize));

  const link = (page: number) => {
    const p = new URLSearchParams();
    if (query.q) p.set("q", query.q);
    if (query.categoryId) p.set("categoryId", query.categoryId);
    if (query.lowStock) p.set("lowStock", "true");
    p.set("page", String(page));
    return `/inventory?${p}`;
  };

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Inventaris</h1>
          <p className="muted text-sm">{meta.total} item</p>
        </div>
        {actor.role === "ADMIN" && <Link href="/inventory/new" className="btn-primary">Tambah item</Link>}
      </header>

      <Flash error={sp.error} ok={sp.ok} />

      <form className="flex flex-wrap items-end gap-3" role="search">
        <div className="min-w-48 flex-1">
          <label className="label" htmlFor="q">Cari nama atau SKU</label>
          <input id="q" name="q" defaultValue={query.q} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="categoryId">Kategori</label>
          <select id="categoryId" name="categoryId" defaultValue={query.categoryId ?? ""} className="input">
            <option value="">Semua</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="lowStock" value="true" defaultChecked={query.lowStock} className="accent-forest" />
          Stok menipis
        </label>
        <button className="btn-ghost">Terapkan</button>
      </form>

      {data.length === 0 ? (
        <p className="panel muted p-8 text-center text-sm">
          Tidak ada item yang cocok.{actor.role === "ADMIN" && " Tambahkan item pertama Anda lewat tombol di atas."}
        </p>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table">
            <thead>
              <tr><th>Item</th><th>Kategori</th><th>Stok</th><th>Harga</th><th>Lokasi</th></tr>
            </thead>
            <tbody>
              {data.map((it) => {
                const low = it.quantity <= it.minStock;
                return (
                  <tr key={it.id}>
                    <td>
                      <Link href={`/inventory/${it.id}`} className="font-medium underline-offset-2 hover:underline">{it.name}</Link>
                      <div className="muted text-xs">{it.sku}</div>
                    </td>
                    <td>{it.category?.name ?? "—"}</td>
                    <td className="tabular-nums">
                      {it.quantity} {it.unit} {low && <span className="badge-low ml-1">Menipis</span>}
                    </td>
                    <td className="tabular-nums">{rupiah(it.price)}</td>
                    <td>{it.location ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between text-sm">
          {query.page > 1 ? <Link className="btn-ghost" href={link(query.page - 1)}>Sebelumnya</Link> : <span />}
          <span className="muted">Halaman {query.page} dari {pages}</span>
          {query.page < pages ? <Link className="btn-ghost" href={link(query.page + 1)}>Berikutnya</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
