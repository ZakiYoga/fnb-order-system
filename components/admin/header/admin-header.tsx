// components/admin/header/admin-header.tsx
"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { HeaderSearch } from "./header-search";
import { HeaderAvatar } from "./header-avatar";
import { ThemeToggle } from "./theme-toggle";
import { breadcrumbMap } from "@/app/(admin)/admin/config/nav";

export function AdminHeader({
  user,
}: {
  user: { name: string; email: string; role: string };
}) {
  const pathname = usePathname();

  // Build breadcrumb dari pathname
  // /admin/orders → ["Admin", "Orders"]
  // /kds          → ["Kitchen Display"]
  const segments = pathname.split("/").filter(Boolean);

  // Cari label untuk path ini
  const currentLabel = breadcrumbMap[pathname] ?? segments[segments.length - 1];

  // Parent label (jika ada)
  const parentPath  =
    segments.length > 1
      ? "/" + segments.slice(0, -1).join("/")
      : null;
  const parentLabel =
    parentPath ? (breadcrumbMap[parentPath] ?? null) : null;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4 transition-[width,height] ease-linear">
      {/* Kiri: Trigger + Breadcrumb */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <SidebarTrigger className="-ml-1" />

        <Breadcrumb>
          <BreadcrumbList>
            {parentLabel && (
              <>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href={parentPath ?? "#"}>
                    {parentLabel}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage>{currentLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Kanan: Search + Theme toggle + Avatar */}
      <div className="flex items-center gap-2">
        <HeaderSearch />
        <ThemeToggle />
        <HeaderAvatar user={user} />
      </div>
    </header>
  );
}