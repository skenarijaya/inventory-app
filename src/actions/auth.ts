"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export async function loginAction(_prev: string | undefined, formData: FormData) {
  const raw = String(formData.get("callbackUrl") ?? "/");
  const redirectTo = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo,
    });
  } catch (e) {
    if (e instanceof AuthError) return "Email atau kata sandi salah.";
    throw e; // redirect sukses ikut dilempar
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
