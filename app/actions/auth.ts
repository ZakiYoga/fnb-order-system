// app/actions/auth.ts
"use server";

import { db } from "@/app/db";
import { users } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/app/lib/validators";
import { setSession, clearSession } from "@/app/lib/auth";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/login?error=Email+atau+password+tidak+valid");
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  const passwordMatch =
    user && (await bcrypt.compare(parsed.data.password, user.password));

  if (!user || !passwordMatch) {
    redirect("/login?error=Email+atau+password+salah");
  }

  await setSession({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  });

  redirect(user.role === "kitchen" ? "/kds" : "/admin/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}