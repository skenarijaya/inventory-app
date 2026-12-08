import { NextResponse } from "next/server";
import { handler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/rbac";
import { createItemSchema, listQuerySchema } from "@/schemas/item";
import { createItem, listItems } from "@/services/item.service";

export const runtime = "nodejs";

export const GET = handler(async (req: Request) => {
  await requireRole("ADMIN", "USER");
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const query = listQuerySchema.parse(params);
  return NextResponse.json(await listItems(query));
});

export const POST = handler(async (req: Request) => {
  const actor = await requireRole("ADMIN");
  const input = createItemSchema.parse(await readJson(req));
  const item = await createItem(actor, input);
  return NextResponse.json({ data: item }, { status: 201 });
});
