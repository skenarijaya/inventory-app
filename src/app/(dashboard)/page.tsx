import Link from "next/link";
import { requirePageRole } from "@/lib/page-guard";
import { dashboardStats } from "@/services/item.service";
import { MOVEMENT_LABEL, dateTime } from "@/lib/format";
import { Flash } from "@/components/flash";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  await requirePageRole("ADMIN", "USER");
  const { denied } = await searchParams;
  const stats = await dashboardStats();

  return (
    <div className="grid gap-8">
      <header>
        <h1>Ringkasan</h1>
        <p className="muted text-sm">Kondisi stok saat ini.</p>
      </header>

      {denied && <Flash error="Anda tidak punya akses ke halaman tersebut." />}

      <dl className="panel grid divide-y divide-ink/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-6">
          <dt className="muted text-sm">Jenis barang</dt>
          <dd className="mt-1 text-3xl font-semibold">{stats.totalItems}</dd>
        </div>
        <div className="p-6">
          <dt className="muted text-sm">Total unit di gudang</dt>
          <dd className="mt-1 text-3xl font-semibold">{stats.totalUnits.toLocaleString("id-ID")}</dd>
        </div>
        <div className="p-6">
          <dt className="muted text-sm">Perlu diisi ulang</dt>
          <dd className="mt-1 flex items-center gap-3 text-3xl font-semibold">
            {stats.lowStock}
            {stats.lowStock > 0 && (
              <Link href="/inventory?lowStock=true" className="badge-low">Lihat</Link>
            )}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="recent">
        <h2 id="recent" className="mb-3">Pergerakan stok terbaru</h2>
        {stats.recent.length === 0 ? (
          <p className="panel muted p-6 text-sm">Belum ada pergerakan. Buka sebuah item untuk mencatat stok masuk atau keluar.</p>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Item</th><th>Jenis</th><th>Jumlah</th><th>Oleh</th><th>Waktu</th></tr>
              </thead>
              <tbody>
                {stats.recent.map((m) => (
                  <tr key={m.id}>
                    <td><Link className="font-medium underline-offset-2 hover:underline" href={`/inventory/${m.item.id}`}>{m.item.name}</Link></td>
                    <td>{MOVEMENT_LABEL[m.type]}</td>
                    <td className="tabular-nums">{m.delta > 0 ? "+" : ""}{m.delta} {m.item.unit}</td>
                    <td>{m.user.name}</td>
                    <td className="muted">{dateTime(m.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
