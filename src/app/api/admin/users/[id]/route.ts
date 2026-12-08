import { NextResponse } from "next/server";
import { handler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/rbac";
import { updateUserSchema } from "@/schemas/user";
import { updateUser } from "@/services/user.service";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  const input = updateUserSchema.parse(await readJson(req));
  return NextResponse.json({ data: await updateUser(actor, id, input) });
});
