// app/(admin)/layout.tsx
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/sidebar/app-sidebar";
import { AdminHeader } from "@/components/admin/header/admin-header";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Ambil session — redirect ke login jika tidak ada
  const session = await getSession();
  if (!session) redirect("/login");

  // Kitchen staff tidak boleh akses admin
  if (session.role === "kitchen") redirect("/kds");

  const user = {
    name:  session.name,
    email: session.email,
    role:  session.role,
  };

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <AdminHeader user={user} />
        <main className="flex flex-1 flex-col gap-4 p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}