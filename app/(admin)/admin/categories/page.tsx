// app/(admin)/admin/categories/page.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Tags, GripVertical } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { ConfirmDialog } from "@/components/admin/shared/confirm-dialog";
import { EmptyState } from "@/components/admin/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet, SheetContent, SheetDescription,
    SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
    Table, TableBody, TableCell, TableHead,
    TableHeader, TableRow,
} from "@/components/ui/table";
import {
    Field, FieldGroup, FieldLabel,
    FieldDescription, FieldError,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

import {
    useCategories,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
} from "@/hooks/use-categories";
import {
    categoryFormSchema,
    type CategoryFormInput,
    type CategoryFormValues,
} from "@/lib/schemas/category.schema";
import type { Category } from "@/app/db/schema";

export default function CategoriesPage() {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selected, setSelected] = useState<Category | null>(null);

    const { data: categories, isLoading } = useCategories();
    const createMutation = useCreateCategory();
    const updateMutation = useUpdateCategory();
    const deleteMutation = useDeleteCategory();

    // 3 generic: Input (form state) → Context → Output (hasil coerce saat submit)
    const form = useForm<CategoryFormInput, undefined, CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: { name: "", slug: "", sortOrder: 0 },
    });

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = form;

    function openCreate() {
        setSelected(null);
        reset({ name: "", slug: "", sortOrder: 0 });
        setSheetOpen(true);
    }

    function openEdit(cat: Category) {
        setSelected(cat);
        reset({ name: cat.name, slug: cat.slug, sortOrder: cat.sortOrder });
        setSheetOpen(true);
    }

    function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
        const value = e.target.value;
        setValue("name", value);
        if (!selected) {
            const slug = value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
            setValue("slug", slug);
        }
    }

    // values di sini sudah OUTPUT type — sortOrder dijamin number
    async function onSubmit(values: CategoryFormValues) {
        if (selected) {
            await updateMutation.mutateAsync({ id: selected.id, data: values });
        } else {
            await createMutation.mutateAsync(values);
        }
        setSheetOpen(false);
    }

    const isPending = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="space-y-6">
            <DynamicBreadcrumb />

            <PageHeader
                title="Kategori"
                description={`${categories?.length ?? 0} kategori menu`}
            >
                <Button size="sm" onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Tambah Kategori
                </Button>
            </PageHeader>

            {/* Tabel */}
            <div className="rounded-xl border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-8"></TableHead>
                            <TableHead>Nama</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead className="text-center">Urutan</TableHead>
                            <TableHead className="w-24 text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                                </TableRow>
                            ))
                        ) : categories?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5}>
                                    <EmptyState
                                        icon={Tags}
                                        title="Belum ada kategori"
                                        description="Mulai dengan membuat kategori pertama untuk mengelompokkan menu."
                                        action={
                                            <Button size="sm" onClick={openCreate}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Tambah Kategori
                                            </Button>
                                        }
                                    />
                                </TableCell>
                            </TableRow>
                        ) : (
                            categories?.map((cat) => (
                                <TableRow key={cat.id}>
                                    <TableCell>
                                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                                    </TableCell>
                                    <TableCell className="font-medium">{cat.name}</TableCell>
                                    <TableCell>
                                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                                            {cat.slug}
                                        </code>
                                    </TableCell>
                                    <TableCell className="text-center text-muted-foreground">
                                        {cat.sortOrder}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => openEdit(cat)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => { setSelected(cat); setDeleteOpen(true); }}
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

            {/* Sheet: Create / Edit — pakai Field, bukan Form */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>{selected ? "Edit Kategori" : "Tambah Kategori"}</SheetTitle>
                        <SheetDescription>
                            {selected
                                ? "Perbarui informasi kategori menu."
                                : "Buat kategori baru untuk mengelompokkan produk."}
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
                        <FieldGroup>
                            <Field data-invalid={!!errors.name}>
                                <FieldLabel htmlFor="name">Nama Kategori</FieldLabel>
                                <Input
                                    id="name"
                                    placeholder="contoh: Makanan Utama"
                                    aria-invalid={!!errors.name}
                                    {...register("name")}
                                    onChange={handleNameChange}
                                />
                                {errors.name && <FieldError>{errors.name.message}</FieldError>}
                            </Field>

                            <Field data-invalid={!!errors.slug}>
                                <FieldLabel htmlFor="slug">Slug</FieldLabel>
                                <Input
                                    id="slug"
                                    placeholder="makanan-utama"
                                    aria-invalid={!!errors.slug}
                                    {...register("slug")}
                                />
                                <FieldDescription>
                                    Dipakai di URL. Hanya huruf kecil, angka, dan tanda hubung.
                                </FieldDescription>
                                {errors.slug && <FieldError>{errors.slug.message}</FieldError>}
                            </Field>

                            <Field data-invalid={!!errors.sortOrder}>
                                <FieldLabel htmlFor="sortOrder">Urutan Tampil</FieldLabel>
                                <Input
                                    id="sortOrder"
                                    type="number"
                                    min={0}
                                    aria-invalid={!!errors.sortOrder}
                                    {...register("sortOrder")}
                                />
                                <FieldDescription>
                                    Angka lebih kecil tampil lebih awal.
                                </FieldDescription>
                                {errors.sortOrder && <FieldError>{errors.sortOrder.message}</FieldError>}
                            </Field>

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" disabled={isPending} className="flex-1">
                                    {isPending ? "Menyimpan..." : selected ? "Simpan Perubahan" : "Buat Kategori"}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>
                                    Batal
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </SheetContent>
            </Sheet>

            <ConfirmDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title={`Hapus kategori "${selected?.name}"?`}
                description="Kategori hanya bisa dihapus jika tidak ada menu yang menggunakannya."
                onConfirm={async () => {
                    if (!selected) return;
                    await deleteMutation.mutateAsync(selected.id);
                    setDeleteOpen(false);
                }}
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}