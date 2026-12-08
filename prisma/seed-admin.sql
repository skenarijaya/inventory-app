-- ============================================================
-- Buat akun Admin pertama + kategori awal.
-- WAJIB: ganti email dan sandi di bawah sebelum menjalankan!
-- Jalankan SETELAH setup.sql berhasil.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO "User" ("id", "email", "name", "passwordHash", "role", "isActive", "updatedAt")
VALUES (
  gen_random_uuid()::text,
  'admin@example.com',                          -- <== GANTI email
  'Administrator',
  crypt('GANTI_SANDI_INI', gen_salt('bf', 12)), -- <== GANTI sandi (min. 8 karakter)
  'ADMIN',
  true,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "Category" ("id", "name") VALUES
  (gen_random_uuid()::text, 'Elektronik'),
  (gen_random_uuid()::text, 'Alat Tulis'),
  (gen_random_uuid()::text, 'Kemasan')
ON CONFLICT ("name") DO NOTHING;
