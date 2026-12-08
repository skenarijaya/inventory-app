import { z } from "zod";

const nullableText = (max: number) =>
  z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    z.string().trim().max(max).nullable(),
  );

const optionalId = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.string().cuid().nullable(),
);

export const createItemSchema = z.object({
  sku: z.string().trim().min(2).max(64).regex(/^[A-Za-z0-9._-]+$/, "SKU hanya boleh huruf, angka, titik, strip, garis bawah"),
  name: z.string().trim().min(1).max(200),
  description: nullableText(2000).optional(),
  quantity: z.coerce.number().int().min(0).default(0),
  minStock: z.coerce.number().int().min(0).default(0),
  unit: z.string().trim().min(1).max(16).default("pcs"),
  price: z.coerce.number().min(0).max(999_999_999),
  location: nullableText(100).optional(),
  categoryId: optionalId.optional(),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;

/** Kuantitas TIDAK bisa diubah di sini, hanya lewat /stock. */
export const updateItemSchema = createItemSchema
  .omit({ quantity: true })
  .partial()
  .extend({ version: z.coerce.number().int().min(0) });
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoryId: z.string().cuid().optional(),
  lowStock: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z
    .string()
    .regex(/^(name|sku|quantity|price|updatedAt):(asc|desc)$/)
    .default("name:asc"),
});
export type ListQuery = z.infer<typeof listQuerySchema>;
