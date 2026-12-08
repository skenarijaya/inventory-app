import { NextResponse } from "next/server";
import { z } from "zod";
import { handler, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { requireRole } from "@/lib/rbac";
import { listCategories } from "@/services/item.service";

export const runtime = "nodejs";

export const GET = handler(async () => {
  await requireRole("ADMIN", "USER");
  return NextResponse.json({ data: await listCategories() });
});

export const POST = handler(async (req: Request) => {
  const actor = await requireRole("ADMIN");
  const { name } = z.object({ name: z.string().trim().min(1).max(80) }).parse(await readJson(req));
  const category = await db.category.create({ data: { name } });
  await writeAudit({ actorId: actor.id, action: "CREATE", entity: "Category", entityId: category.id, after: category });
  return NextResponse.json({ data: category }, { status: 201 });
});
