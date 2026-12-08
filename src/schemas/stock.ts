import { z } from "zod";

export const stockMovementSchema = z
  .object({
    type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
    amount: z.coerce.number().int().min(-1_000_000).max(1_000_000),
    reason: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().trim().max(300).optional(),
    ),
  })
  .superRefine((v, ctx) => {
    if (v.type !== "ADJUSTMENT" && v.amount <= 0) {
      ctx.addIssue({ code: "custom", path: ["amount"], message: "Jumlah harus lebih dari 0" });
    }
    if (v.type === "ADJUSTMENT" && v.amount === 0) {
      ctx.addIssue({ code: "custom", path: ["amount"], message: "Penyesuaian tidak boleh 0" });
    }
  });
export type StockInput = z.infer<typeof stockMovementSchema>;
