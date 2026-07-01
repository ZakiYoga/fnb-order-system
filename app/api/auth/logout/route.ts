// app/api/auth/logout/route.ts
import { clearSession } from "@/app/lib/auth";
import { apiSuccess } from "@/app/lib/utils";

export async function POST() {
  await clearSession();
  return apiSuccess(null, "Logout berhasil");
}