import { NextResponse } from "next/server";
import { z } from "zod";
import { handler } from "@/lib/api";
import { requireRole } from "@/lib/rbac";
import { listAuditLogs } from "@/services/user.service";

export const runtime = "nodejs";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(30),
  entity: z.string().max(40).optional(),
  actorId: z.string().max(40).optional(),
});

export const GET = handler(async (req: Request) => {
  await requireRole("ADMIN");
  const q = querySchema.parse(Object.fromEntries(new URL(req.url).searchParams));
  return NextResponse.json(await listAuditLogs(q));
});
