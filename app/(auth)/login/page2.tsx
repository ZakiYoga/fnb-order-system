// app/(auth)/login/page.tsx
import { loginAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function LoginPage2({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold text-zinc-900">Warung Kita</h1>
          <p className="text-sm text-zinc-500 mt-1">Masuk ke panel staf</p>
        </div>

        <form action={loginAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-700 mb-1">
              Email
            </label>
            <Input id="email" name="email" type="email"
              placeholder="email@warungkita.id" required autoComplete="email" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-700 mb-1">
              Password
            </label>
            <Input id="password" name="password" type="password"
              placeholder="••••••••" required autoComplete="current-password" />
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">
              {decodeURIComponent(error)}
            </p>
          )}

          <Button type="submit" className="w-full">Masuk</Button>
        </form>

        <p className="text-xs text-zinc-400 mt-6 text-center">
          Admin · Kasir · Dapur — hanya untuk staf
        </p>
      </div>
    </div>
  );
}