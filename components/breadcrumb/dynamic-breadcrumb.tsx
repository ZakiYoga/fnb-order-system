// components/dynamic-breadcrumb.tsx
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, HomeIcon, LayoutDashboard } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const labelMap: Record<string, string> = {
  dashboard: "Dashboard",
  settings: "Settings",
}

function formatLabel(segment: string) {
  return (
    labelMap[segment] ??
    segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ")
  )
}

export interface BreadcrumbItemType {
  label: string
  href?: string
  icon?: LucideIcon // opsional, dipakai untuk render icon
}

interface DynamicBreadcrumbProps {
  items?: BreadcrumbItemType[]
  homeIcon?: React.ReactNode // default icon untuk item pertama
}

export function DynamicBreadcrumb({
  items: customItems,
  homeIcon = <Home className="size-4" />,
}: DynamicBreadcrumbProps) {
  const pathname = usePathname()

  const items: BreadcrumbItemType[] =
    customItems ??
    pathname
      .split("/")
      .filter(Boolean)
      .map((seg, index, segments) => ({
        label: formatLabel(seg),
        href: "/" + segments.slice(0, index + 1).join("/"),
      }))

  // Item pertama selalu dianggap "Home" kalau gak ada custom items,
  // atau ambil dari customItems[0] kalau ada
  const firstItem: BreadcrumbItemType =
    items.length > 0 && customItems
      ? items[0]
      : { label: "", href: "/" , icon: LayoutDashboard}

  const restItems = customItems ? items : items // tetap pakai items, firstItem cuma untuk render khusus
  const shouldCollapse = restItems.length > 3
  const lastItem = restItems[restItems.length - 1]
  const middleItems = customItems ? restItems.slice(1, -1) : restItems.slice(1, -1)
  const hiddenItems = shouldCollapse ? middleItems : []
  const visibleMiddleItems = shouldCollapse ? [] : middleItems

  // Render icon kalau ada (dari item, atau fallback ke homeIcon untuk item pertama)
  const renderIcon = (item: BreadcrumbItemType, isFirst: boolean) => {
    if (item.icon) {
      const Icon = item.icon
      return <Icon className="size-4" />
    }
    if (isFirst && !customItems) return homeIcon
    return null
  }

  if (restItems.length === 0 && !customItems) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* Item pertama: Home / Dashboard dengan icon */}
        <BreadcrumbItem>
          {firstItem.href ? (
            <BreadcrumbLink asChild>
              <Link href={firstItem.href} className="flex items-center gap-1.5">
                {renderIcon(firstItem, true)}
                <span>{firstItem.label}</span>
              </Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="flex items-center gap-1.5">
              {renderIcon(firstItem, true)}
              <span>{firstItem.label}</span>
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {restItems.length > 0 && <BreadcrumbSeparator />}

        {restItems.length === 1 && !customItems ? null : (
          <>
            {shouldCollapse && (
              <>
                <BreadcrumbItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon-sm" variant="ghost">
                        <BreadcrumbEllipsis />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuGroup>
                        {hiddenItems.map((item, idx) =>
                          item.href ? (
                            <DropdownMenuItem key={item.href + idx} asChild>
                              <Link href={item.href}>{item.label}</Link>
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem key={item.label + idx} disabled>
                              {item.label}
                            </DropdownMenuItem>
                          )
                        )}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}

            {visibleMiddleItems.map((item, idx) => (
              <React.Fragment key={(item.href ?? item.label) + idx}>
                <BreadcrumbItem>
                  {item.href ? (
                    <BreadcrumbLink asChild>
                      <Link href={item.href} className="flex items-center gap-1.5">
                        {renderIcon(item, false)}
                        <span>{item.label}</span>
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </React.Fragment>
            ))}

            <BreadcrumbItem>
              <BreadcrumbPage>{lastItem.label}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}