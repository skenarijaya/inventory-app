import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <main className="grid min-h-screen md:grid-cols-[1fr_minmax(0,28rem)]">
      <section className="hidden bg-forest p-12 text-sand md:flex md:flex-col md:justify-between">
        <p className="text-lg font-semibold">Stokku</p>
        <div>
          <h1 className="max-w-md text-4xl leading-tight">Setiap barang tercatat, setiap perubahan terlacak.</h1>
          <p className="mt-4 max-w-sm text-sand/70">
            Catat stok masuk dan keluar, pantau barang yang hampir habis, dan lihat siapa mengubah apa.
          </p>
        </div>
        <span className="h-1 w-16 bg-amber" aria-hidden />
      </section>

      <section className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="mb-1">Masuk</h1>
          <p className="muted mb-6 text-sm">Gunakan akun yang diberikan Admin.</p>
          <LoginForm callbackUrl={callbackUrl ?? "/"} />
        </div>
      </section>
    </main>
  );
}
