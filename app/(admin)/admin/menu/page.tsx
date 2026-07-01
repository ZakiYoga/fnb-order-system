// app/(admin)/admin/menu/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Pencil, Trash2, UtensilsCrossed, ToggleLeft, ToggleRight } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { ConfirmDialog } from "@/components/admin/shared/confirm-dialog";
import { EmptyState } from "@/components/admin/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

import { useProducts, useDeleteProduct, useToggleProductAvailability } from "@/hooks/use-products";
import { useCategories } from "@/hooks/use-categories";

export default function MenuPage() {
  const router              = useRouter();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState("");

  const { data: categories } = useCategories();
  const { data: products, isLoading } = useProducts(
    catFilter !== "all" ? parseInt(catFilter) : undefined,
  );
  const deleteMutation = useDeleteProduct();
  const toggleMutation = useToggleProductAvailability();

  const filtered = products?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  function formatPrice(price: string) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(parseFloat(price));
  }

  return (
    <div className="space-y-6">
      <DynamicBreadcrumb />

      <PageHeader
        title="Produk"
        description={`${products?.length ?? 0} produk terdaftar`}
      >
        <Button size="sm" onClick={() => router.push("/admin/menu/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Produk
        </Button>
      </PageHeader>

      {/* Filter bar */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Semua kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={String(cat.id)}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabel Produk */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Produk</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Harga</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Rekomendasi</TableHead>
              <TableHead className="w-24 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : filtered?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState
                    icon={UtensilsCrossed}
                    title="Tidak ada produk"
                    description={search ? `Tidak ada produk dengan nama "${search}"` : "Belum ada produk di kategori ini."}
                    action={
                      !search && (
                        <Button size="sm" onClick={() => router.push("/admin/menu/new")}>
                          <Plus className="mr-2 h-4 w-4" /> Tambah Produk
                        </Button>
                      )
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-10 w-10 rounded-lg object-cover bg-muted"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                          <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <span className="font-medium">{product.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {product.categoryName}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatPrice(product.price)}
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      onClick={() => toggleMutation.mutate({ id: product.id, isAvailable: !product.isAvailable })}
                      className="inline-flex items-center gap-1.5 text-sm"
                    >
                      {product.isAvailable ? (
                        <><ToggleRight className="h-5 w-5 text-green-600" /><span className="text-green-600">Aktif</span></>
                      ) : (
                        <><ToggleLeft className="h-5 w-5 text-muted-foreground" /><span className="text-muted-foreground">Nonaktif</span></>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-center">
                    {product.isRecommended && (
                      <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-900/20">
                        ⭐ Rekomendasi
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => router.push(`/admin/menu/${product.id}`)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          setSelectedId(product.id);
                          setSelectedName(product.name);
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Hapus produk "${selectedName}"?`}
        description="Produk yang sudah ada di order tidak akan terpengaruh karena harga sudah di-snapshot."
        onConfirm={async () => {
          if (!selectedId) return;
          await deleteMutation.mutateAsync(selectedId);
          setDeleteOpen(false);
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}