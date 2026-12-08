import { NextResponse } from "next/server";
import { handler, readJson } from "@/lib/api";
import { HttpError, requireRole } from "@/lib/rbac";
import { updateItemSchema } from "@/schemas/item";
import { deleteItem, getItem, updateItem } from "@/services/item.service";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  await requireRole("ADMIN", "USER");
  const { id } = await params;
  const item = await getItem(id);
  if (!item) throw new HttpError(404, "Item tidak ditemukan");
  return NextResponse.json({ data: item });
});

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  const input = updateItemSchema.parse(await readJson(req));
  return NextResponse.json({ data: await updateItem(actor, id, input) });
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  await deleteItem(actor, id);
  return new Response(null, { status: 204 });
});
