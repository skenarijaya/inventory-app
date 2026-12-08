import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function upsertUser(email: string, password: string, name: string, role: "ADMIN" | "USER") {
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: {},
    create: {
      email: email.toLowerCase(),
      name,
      role,
      passwordHash: await bcrypt.hash(password, 12),
    },
  });
  console.log(`✔ ${role}: ${email}`);
}

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error("Isi SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD (min. 8 karakter) di .env");
  }
  await upsertUser(adminEmail, adminPassword, "Administrator", "ADMIN");

  if (process.env.SEED_USER_EMAIL && process.env.SEED_USER_PASSWORD) {
    await upsertUser(process.env.SEED_USER_EMAIL, process.env.SEED_USER_PASSWORD, "Staf Gudang", "USER");
  }

  for (const name of ["Elektronik", "Alat Tulis", "Kemasan"]) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log("✔ Kategori awal dibuat");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
