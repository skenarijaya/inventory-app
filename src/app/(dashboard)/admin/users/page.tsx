import type { Metadata } from "next";
import { requirePageRole } from "@/lib/page-guard";
import { listUsers } from "@/services/user.service";
import {
  createUserAction, resetPasswordAction, setUserActiveAction, setUserRoleAction,
} from "@/actions/users";
import { dateTime } from "@/lib/format";
import { Flash } from "@/components/flash";

export const metadata: Metadata = { title: "Pengguna" };
export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const me = await requirePageRole("ADMIN");
  const sp = await searchParams;
  const users = await listUsers();

  return (
    <div className="grid gap-8">
      <header>
        <h1>Pengguna</h1>
        <p className="muted text-sm">Admin bisa mengelola semua data. User hanya melihat inventaris dan mengubah stok.</p>
      </header>

      <Flash error={sp.error} ok={sp.ok} />

      <section className="panel overflow-x-auto">
        <table className="table">
          <thead><tr><th>Nama</th><th>Role</th><th>Status</th><th>Dibuat</th><th>Tindakan</th></tr></thead>
          <tbody>
            {users.map((u) => {
              const isMe = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="font-medium">{u.name}{isMe && <span className="muted"> (Anda)</span>}</div>
                    <div className="muted text-xs">{u.email}</div>
                  </td>
                  <td>
                    <form action={setUserRoleAction.bind(null, u.id)} className="flex items-center gap-2">
                      <select name="role" defaultValue={u.role} disabled={isMe} className="input w-28 py-1" aria-label={`Role ${u.name}`}>
                        <option value="ADMIN">Admin</option>
                        <option value="USER">User</option>
                      </select>
                      {!isMe && <button className="btn-ghost px-3 py-1">Simpan</button>}
                    </form>
                  </td>
                  <td>{u.isActive ? <span className="badge">Aktif</span> : <span className="badge-low">Nonaktif</span>}</td>
                  <td className="muted whitespace-nowrap">{dateTime(u.createdAt)}</td>
                  <td>
                    <div className="flex flex-wrap items-center gap-2">
                      {!isMe && (
                        <form action={setUserActiveAction.bind(null, u.id, !u.isActive)}>
                          <button className="btn-ghost px-3 py-1">{u.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
                        </form>
                      )}
                      <form action={resetPasswordAction.bind(null, u.id)} className="flex gap-2">
                        <input name="password" type="password" minLength={8} required placeholder="Sandi baru" className="input w-32 py-1" aria-label={`Sandi baru ${u.name}`} />
                        <button className="btn-ghost px-3 py-1">Ganti</button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-3">Tambah pengguna</h2>
        <form action={createUserAction} className="panel grid gap-4 p-6 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Nama</label>
            <input id="name" name="name" required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="password">Kata sandi awal</label>
            <input id="password" name="password" type="password" minLength={8} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="role">Role</label>
            <select id="role" name="role" defaultValue="USER" className="input">
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="sm:col-span-2"><button className="btn-primary">Buat pengguna</button></div>
        </form>
      </section>
    </div>
  );
}
