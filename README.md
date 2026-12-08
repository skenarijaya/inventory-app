# Stokku — Aplikasi Manajemen Inventaris

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Prisma · PostgreSQL (Neon/Supabase) · Auth.js · siap deploy ke Vercel.

**Role**
- **Admin**: CRUD item, kelola pengguna, lihat log audit, penyesuaian stok.
- **User**: lihat inventaris dan catat stok masuk/keluar saja.

Keamanan berlapis: `middleware.ts` (cek login + role di edge) → `requireRole()` di setiap route/aksi (cek ulang ke DB) → constraint di database (stok tidak boleh negatif, log audit append-only).

---

## 1. Pasang database

### Opsi A — Neon (disarankan)
1. Daftar di https://neon.tech → **Create project** (pilih region terdekat, mis. Singapore).
2. Di dashboard klik **Connect**. Ambil dua connection string:
   - Aktifkan toggle **Connection pooling** → salin → ini `DATABASE_URL` (host mengandung `-pooler`).
   - Matikan toggle pooling → salin → ini `DIRECT_URL`.

### Opsi B — Supabase
1. Buat project di https://supabase.com.
2. **Project Settings → Database → Connection string**.
   - `DATABASE_URL`: mode **Transaction pooler** (port `6543`), tambahkan `?pgbouncer=true` di akhir.
   - `DIRECT_URL`: **Direct connection** (port `5432`) atau Session pooler.

### Opsi C — Postgres lokal (untuk coba-coba)
```bash
docker run --name stokku-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
# DATABASE_URL dan DIRECT_URL sama: postgresql://postgres:postgres@localhost:5432/postgres
```

## 1b. Jalur tanpa terminal (langsung di Neon)

Tidak perlu menjalankan Prisma di komputer. Di Neon buka **SQL Editor**, lalu:
1. Tempel isi `prisma/setup.sql` → **Run** (membuat tabel, constraint, dan trigger).
2. Ubah email dan sandi di `prisma/seed-admin.sql`, tempel → **Run** (membuat Admin pertama).
3. Isi environment variable di Vercel (lihat bagian 4), lalu deploy.

Jika kelak mengubah `schema.prisma`, perubahan tabel harus Anda terapkan sendiri lewat SQL.

## 2. Jalankan lokal

```bash
npm install
cp .env.example .env        # lalu isi nilainya
```

Isi `.env`:
```env
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require"
DIRECT_URL="postgresql://.../neondb?sslmode=require"
AUTH_SECRET="hasil dari: openssl rand -base64 32"
AUTH_TRUST_HOST=true
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="ganti-dengan-sandi-kuat"
```

Siapkan tabel, constraint, dan admin pertama (urutan ini penting):

```bash
npm run db:migrate -- --name init   # buat tabel
npm run db:constraints              # CHECK stok >= 0 + log audit append-only
npm run db:seed                     # buat akun Admin + kategori awal
npm run dev
```

Buka http://localhost:3000 lalu login dengan email dan sandi seed. Lihat isi database: `npm run db:studio`.

> Commit folder `prisma/migrations/` yang terbentuk ke Git, karena dipakai untuk database produksi.

## 3. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: inventory app"
git branch -M main
git remote add origin https://github.com/USERNAME/inventory-app.git
git push -u origin main
```
Pastikan `.env` tidak ikut ter-commit (sudah ada di `.gitignore`).

## 4. Deploy ke Vercel

1. https://vercel.com → **Add New → Project** → impor repo GitHub.
2. Di **Environment Variables** isi: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (buat nilai baru untuk produksi), `AUTH_TRUST_HOST=true`.
3. Klik **Deploy**.
4. Terapkan migrasi ke database produksi **dari komputer Anda** (sekali, dan setiap ada migrasi baru), dengan `.env` yang menunjuk ke database produksi:
   ```bash
   npm run db:deploy
   npm run db:constraints
   npm run db:seed        # hanya pertama kali
   ```
5. Setelah login pertama, ganti sandi admin dari halaman **Pengguna** dan hapus `SEED_*` dari `.env`.

Tips: gunakan database/branch Neon terpisah untuk Preview agar tidak menyentuh data produksi.

## 5. Struktur penting

```
prisma/               schema, constraints.sql, seed.ts
src/middleware.ts     gerbang login + role (edge)  — Next 16: ganti nama jadi proxy.ts
src/lib/policy.ts     tabel aturan route → role (satu sumber kebenaran)
src/lib/rbac.ts       requireRole() — cek ulang di server
src/services/         logika bisnis (transaksi, locking, audit)
src/app/api/          REST API (items, stock, categories, admin/*)
src/actions/          Server Actions untuk form
```

## 6. API ringkas

| Method | Route | Role |
|---|---|---|
| GET | `/api/items?q=&categoryId=&lowStock=true&page=&sort=name:asc` | Admin, User |
| POST | `/api/items` | Admin |
| GET | `/api/items/:id` | Admin, User |
| PATCH | `/api/items/:id` (wajib kirim `version`) | Admin |
| DELETE | `/api/items/:id` (soft delete) | Admin |
| POST | `/api/items/:id/stock` `{type, amount, reason}` | Admin, User (`ADJUSTMENT` hanya Admin) |
| GET/POST | `/api/categories` | GET: semua · POST: Admin |
| GET/POST | `/api/admin/users` | Admin |
| PATCH | `/api/admin/users/:id` | Admin |
| GET | `/api/admin/audit-logs` | Admin |

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `Can't reach database server` | Pastikan `?sslmode=require` ada di URL Neon |
| `prepared statement ... already exists` | Supabase: tambahkan `?pgbouncer=true` di `DATABASE_URL` |
| `MissingSecret` | Isi `AUTH_SECRET` (lokal dan di Vercel) |
| Migrasi gagal di host `-pooler` | Pastikan `DIRECT_URL` memakai host non-pooler |
| Error `relation "Item" does not exist` saat `db:constraints` | Jalankan `db:migrate` dulu |
