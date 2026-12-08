import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/page-guard";
import { getItem } from "@/services/item.service";
import { deleteItemAction, stockAction } from "@/actions/items";
import { MOVEMENT_LABEL, dateTime, rupiah } from "@/lib/format";
import { Flash } from "@/components/flash";

export const dynamic = "force-dynamic";

export default async function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const actor = await requirePageRole("ADMIN", "USER");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const item = await getItem(id);
  if (!item) notFound();

  const isAdmin = actor.role === "ADMIN";
  const low = item.quantity <= item.minStock;

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/inventory" className="muted text-sm hover:underline">← Inventaris</Link>
          <h1 className="mt-1">{item.name}</h1>
          <p className="muted text-sm">{item.sku}{item.category && ` · ${item.category.name}`}</p>
        </div>
        {isAdmin && <Link href={`/inventory/${item.id}/edit`} className="btn-ghost">Ubah data</Link>}
      </header>

      <Flash error={sp.error} ok={sp.ok} />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="panel p-6">
          <p className="muted text-sm">Stok saat ini</p>
          <p className="mt-1 flex items-center gap-3 text-4xl font-semibold tabular-nums">
            {item.quantity} <span className="text-lg font-normal">{item.unit}</span>
            {low && <span className="badge-low">Menipis</span>}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div><dt className="muted">Batas minimum</dt><dd>{item.minStock} {item.unit}</dd></div>
            <div><dt className="muted">Harga</dt><dd>{rupiah(item.price)}</dd></div>
            <div><dt className="muted">Lokasi</dt><dd>{item.location ?? "—"}</dd></div>
            <div><dt className="muted">Diperbarui</dt><dd>{dateTime(item.updatedAt)}</dd></div>
            {item.description && (
              <div className="col-span-2"><dt className="muted">Deskripsi</dt><dd className="whitespace-pre-line">{item.description}</dd></div>
            )}
          </dl>
        </section>

        <form action={stockAction.bind(null, item.id)} className="panel grid content-start gap-4 p-6">
          <h2>Catat perubahan stok</h2>
          <div>
            <label className="label" htmlFor="type">Jenis</label>
            <select id="type" name="type" className="input" defaultValue="IN">
              <option value="IN">Masuk (+)</option>
              <option value="OUT">Keluar (−)</option>
              {isAdmin && <option value="ADJUSTMENT">Penyesuaian (+/−)</option>}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="amount">Jumlah</label>
            <input id="amount" name="amount" type="number" step={1} required className="input" />
            {isAdmin && <p className="muted mt-1 text-xs">Untuk penyesuaian, isi angka negatif untuk mengurangi.</p>}
          </div>
          <div>
            <label className="label" htmlFor="reason">Catatan</label>
            <input id="reason" name="reason" maxLength={300} className="input" placeholder="Opsional" />
          </div>
          <button className="btn-accent">Simpan</button>
        </form>
      </div>

      <section aria-labelledby="history">
        <h2 id="history" className="mb-3">Riwayat stok</h2>
        {item.movements.length === 0 ? (
          <p className="panel muted p-6 text-sm">Belum ada pergerakan untuk item ini.</p>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="table">
              <thead><tr><th>Waktu</th><th>Jenis</th><th>Perubahan</th><th>Stok akhir</th><th>Oleh</th><th>Catatan</th></tr></thead>
              <tbody>
                {item.movements.map((m) => (
                  <tr key={m.id}>
                    <td className="muted whitespace-nowrap">{dateTime(m.createdAt)}</td>
                    <td>{MOVEMENT_LABEL[m.type]}</td>
                    <td className="tabular-nums">{m.delta > 0 ? "+" : ""}{m.delta}</td>
                    <td className="tabular-nums">{m.quantityAfter}</td>
                    <td>{m.user.name}</td>
                    <td>{m.reason ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isAdmin && (
        <details className="panel p-4">
          <summary className="cursor-pointer text-sm font-medium">Hapus item</summary>
          <form action={deleteItemAction.bind(null, item.id)} className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-sm">Item disembunyikan dari daftar. Riwayat stok dan log audit tetap tersimpan.</p>
            <button className="btn-danger">Ya, hapus item ini</button>
          </form>
        </details>
      )}
    </div>
  );
}
