import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Minimal 8 karakter").max(72),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    role: z.enum(["ADMIN", "USER"]),
    isActive: z.boolean(),
    password: z.string().min(8, "Minimal 8 karakter").max(72),
  })
  .partial();
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
