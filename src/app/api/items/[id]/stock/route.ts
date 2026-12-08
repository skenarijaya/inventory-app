import { NextResponse } from "next/server";
import { handler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/rbac";
import { stockMovementSchema } from "@/schemas/stock";
import { applyStockMovement } from "@/services/stock.service";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const POST = handler(async (req: Request, { params }: Ctx) => {
  const actor = await requireRole("ADMIN", "USER");
  const { id } = await params;
  const input = stockMovementSchema.parse(await readJson(req));
  const movement = await applyStockMovement(actor, id, input);
  return NextResponse.json({ data: movement }, { status: 201 });
});
