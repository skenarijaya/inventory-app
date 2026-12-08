import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { logoutAction } from "@/actions/auth";
import { NavLink } from "@/components/nav-link";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const isAdmin = session.user.role === "ADMIN";

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-forest text-sand md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex h-full flex-col gap-4 p-4 md:p-5">
          <p className="px-3 text-lg font-semibold">Stokku</p>

          <nav aria-label="Utama" className="-mx-1 flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
            <NavLink href="/">Ringkasan</NavLink>
            <NavLink href="/inventory">Inventaris</NavLink>
            {isAdmin && <NavLink href="/admin/users">Pengguna</NavLink>}
            {isAdmin && <NavLink href="/admin/audit-logs">Log audit</NavLink>}
          </nav>

          <div className="mt-auto hidden border-t border-sand/20 pt-4 md:block">
            <p className="truncate px-3 text-sm font-medium">{session.user.name}</p>
            <p className="px-3 pb-3 text-xs text-sand/60">{isAdmin ? "Admin" : "User"}</p>
            <form action={logoutAction}>
              <button className="w-full rounded-md px-3 py-2 text-left text-sm text-sand/80 hover:bg-sand/10">Keluar</button>
            </form>
          </div>
          <form action={logoutAction} className="md:hidden">
            <button className="text-sm text-sand/80 underline">Keluar ({session.user.name})</button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
