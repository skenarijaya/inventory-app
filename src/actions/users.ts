"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/rbac";
import { createUserSchema, updateUserSchema } from "@/schemas/user";
import { createUser, updateUser } from "@/services/user.service";
import { formObject, guard, withMessage } from "./util";

const BACK = "/admin/users";

export async function createUserAction(formData: FormData) {
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    return createUser(actor, createUserSchema.parse(formObject(formData)));
  }, BACK);
  revalidatePath(BACK);
  redirect(withMessage(BACK, "ok", "Pengguna dibuat"));
}

export async function setUserRoleAction(id: string, formData: FormData) {
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    const { role } = updateUserSchema.pick({ role: true }).parse(formObject(formData));
    return updateUser(actor, id, { role });
  }, BACK);
  revalidatePath(BACK);
  redirect(withMessage(BACK, "ok", "Role diperbarui"));
}

export async function setUserActiveAction(id: string, isActive: boolean) {
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    return updateUser(actor, id, { isActive });
  }, BACK);
  revalidatePath(BACK);
  redirect(withMessage(BACK, "ok", isActive ? "Akun diaktifkan" : "Akun dinonaktifkan"));
}

export async function resetPasswordAction(id: string, formData: FormData) {
  await guard(async () => {
    const actor = await requireRole("ADMIN");
    const { password } = updateUserSchema.pick({ password: true }).parse(formObject(formData));
    return updateUser(actor, id, { password });
  }, BACK);
  redirect(withMessage(BACK, "ok", "Kata sandi diganti"));
}
