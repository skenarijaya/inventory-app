import { NextResponse } from "next/server";
import { handler, readJson } from "@/lib/api";
import { requireRole } from "@/lib/rbac";
import { createUserSchema } from "@/schemas/user";
import { createUser, listUsers } from "@/services/user.service";

export const runtime = "nodejs";

export const GET = handler(async () => {
  await requireRole("ADMIN");
  return NextResponse.json({ data: await listUsers() });
});

export const POST = handler(async (req: Request) => {
  const actor = await requireRole("ADMIN");
  const input = createUserSchema.parse(await readJson(req));
  return NextResponse.json({ data: await createUser(actor, input) }, { status: 201 });
});
