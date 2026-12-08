import type { Metadata } from "next";
import Link from "next/link";
import { requirePageRole } from "@/lib/page-guard";
import { listAuditLogs } from "@/services/user.service";
import { dateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Log audit" };
export const dynamic = "force-dynamic";

const ENTITIES = ["Item", "User", "Category"];

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; entity?: string }>;
}) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const entity = ENTITIES.includes(sp.entity ?? "") ? sp.entity : undefined;

  const { data, meta } = await listAuditLogs({ page, pageSize: 30, entity });
  const pages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  const href = (p: number) => `/admin/audit-logs?page=${p}${entity ? `&entity=${entity}` : ""}`;

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Log audit</h1>
          <p className="muted text-sm">Catatan permanen siapa mengubah apa. Tidak bisa diedit atau dihapus.</p>
        </div>
        <form className="flex items-end gap-2">
          <div>
            <label className="label" htmlFor="entity">Objek</label>
            <select id="entity" name="entity" defaultValue={entity ?? ""} className="input">
              <option value="">Semua</option>
              {ENTITIES.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <button className="btn-ghost">Filter</button>
        </form>
      </header>

      {data.length === 0 ? (
        <p className="panel muted p-8 text-center text-sm">Belum ada aktivitas tercatat.</p>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table">
            <thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Objek</th><th>Detail</th></tr></thead>
            <tbody>
              {data.map((l) => (
                <tr key={l.id}>
                  <td className="muted whitespace-nowrap">{dateTime(l.createdAt)}</td>
                  <td>{l.actor?.name ?? "—"}</td>
                  <td><span className="badge">{l.action}</span></td>
                  <td>{l.entity}{l.entityId && <div className="muted text-xs">{l.entityId}</div>}</td>
                  <td className="max-w-xs">
                    {(l.before || l.after) ? (
                      <details>
                        <summary className="cursor-pointer text-xs underline">Lihat</summary>
                        <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs">{JSON.stringify({ before: l.before, after: l.after }, null, 2)}</pre>
                      </details>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between text-sm">
          {page > 1 ? <Link className="btn-ghost" href={href(page - 1)}>Sebelumnya</Link> : <span />}
          <span className="muted">Halaman {page} dari {pages}</span>
          {page < pages ? <Link className="btn-ghost" href={href(page + 1)}>Berikutnya</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
