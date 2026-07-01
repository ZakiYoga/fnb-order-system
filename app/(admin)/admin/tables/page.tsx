// app/(admin)/admin/tables/page.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Table2, QrCode, Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { TableStatusBadge } from "@/components/admin/shared/status-badge";
import { ConfirmDialog } from "@/components/admin/shared/confirm-dialog";
import { EmptyState } from "@/components/admin/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet, SheetContent, SheetDescription,
    SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { tableFormSchema, type TableFormInput, type TableFormValues } from "@/lib/schemas/table.schema";
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

import { useTables, useCreateTable, useUpdateTable, useDeleteTable } from "@/hooks/use-tables";
import type { Table as TableType } from "@/app/db/schema";

export default function TablesPage() {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [qrOpen, setQrOpen] = useState(false);
    const [selected, setSelected] = useState<TableType | null>(null);

    const { data: tables, isLoading } = useTables();
    const createMutation = useCreateTable();
    const updateMutation = useUpdateTable();
    const deleteMutation = useDeleteTable();

    const form = useForm<TableFormInput, undefined, TableFormValues>({
        resolver: zodResolver(tableFormSchema),
        defaultValues: { code: "", name: "", capacity: 4 },
    });

    const { register, handleSubmit, reset, setValue, formState: { errors } } = form;


    const baseUrl = typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_BASE_URL ?? "";

    function openCreate() {
        setSelected(null);
        form.reset({ code: "", name: "", capacity: 4 });
        setSheetOpen(true);
    }

    function openEdit(table: TableType) {
        setSelected(table);
        form.reset({ code: table.code, name: table.name, capacity: table.capacity });
        setSheetOpen(true);
    }

    async function onSubmit(values: TableFormValues) {
        if (selected) {
            await updateMutation.mutateAsync({ code: selected.code, data: values });
        } else {
            await createMutation.mutateAsync(values);
        }
        setSheetOpen(false);
    }

    function downloadQR(table: TableType) {
        const svg = document.getElementById(`qr-${table.code}`);
        if (!svg) return;
        const svgData = new XMLSerializer().serializeToString(svg);
        const blob = new Blob([svgData], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `QR-Meja-${table.code}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    }

    const isPending = createMutation.isPending || updateMutation.isPending;

    return (
        <div className="space-y-6">
            <DynamicBreadcrumb />

            <PageHeader
                title="Meja & QR Code"
                description={`${tables?.length ?? 0} meja terdaftar`}
            >
                <Button size="sm" onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Tambah Meja
                </Button>
            </PageHeader>

            {/* Grid meja */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-44 rounded-xl" />
                    ))}
                </div>
            ) : tables?.length === 0 ? (
                <EmptyState
                    icon={Table2}
                    title="Belum ada meja"
                    description="Tambah meja dan generate QR code untuk mulai menerima order."
                    action={
                        <Button size="sm" onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" /> Tambah Meja
                        </Button>
                    }
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {tables?.map((table) => (
                        <div
                            key={table.id}
                            className="rounded-xl border bg-card p-4 space-y-3 hover:shadow-md transition-shadow"
                        >
                            {/* Header card */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="text-lg font-bold">{table.code}</div>
                                    <div className="text-sm text-muted-foreground">{table.name}</div>
                                </div>
                                <TableStatusBadge status={table.status} />
                            </div>

                            {/* QR Code preview kecil */}
                            <div
                                className="flex justify-center cursor-pointer"
                                onClick={() => { setSelected(table); setQrOpen(true); }}
                            >
                                <div className="p-2 bg-white rounded-lg border" id={`qr-${table.code}`}>
                                    <QRCodeSVG
                                        value={`${baseUrl}/table/${table.code}`}
                                        size={80}
                                        level="M"
                                    />
                                </div>
                            </div>

                            {/* Info kapasitas */}
                            <div className="text-xs text-muted-foreground text-center">
                                Kapasitas {table.capacity} orang
                            </div>

                            {/* Aksi */}
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => openEdit(table)}
                                >
                                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                                    Edit
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => downloadQR(table)}
                                >
                                    <Download className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                    onClick={() => { setSelected(table); setDeleteOpen(true); }}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Sheet: Create / Edit */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>{selected ? "Edit Meja" : "Tambah Meja"}</SheetTitle>
                        <SheetDescription>
                            {selected ? "Perbarui data meja." : "Tambah meja baru dan generate QR code-nya."}
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
                        <FieldGroup>
                            <Field data-invalid={!!errors.code}>
                                <FieldLabel htmlFor="code">Kode Meja</FieldLabel>
                                <Input
                                    id="code"
                                    placeholder="A1"
                                    disabled={!!selected}
                                    aria-invalid={!!errors.code}
                                    {...register("code")}
                                    onChange={(e) => setValue("code", e.target.value.toUpperCase())}
                                />
                                <FieldDescription>
                                    Huruf kapital dan angka saja. Tidak bisa diubah setelah dibuat.
                                </FieldDescription>
                                {errors.code && <FieldError>{errors.code.message}</FieldError>}
                            </Field>

                            <Field data-invalid={!!errors.name}>
                                <FieldLabel htmlFor="name">Nama Meja</FieldLabel>
                                <Input id="name" placeholder="Meja A1" aria-invalid={!!errors.name} {...register("name")} />
                                {errors.name && <FieldError>{errors.name.message}</FieldError>}
                            </Field>

                            <Field data-invalid={!!errors.capacity}>
                                <FieldLabel htmlFor="capacity">Kapasitas (orang)</FieldLabel>
                                <Input
                                    id="capacity"
                                    type="number"
                                    min={1}
                                    max={50}
                                    aria-invalid={!!errors.capacity}
                                    {...register("capacity")}
                                />
                                {errors.capacity && <FieldError>{errors.capacity.message}</FieldError>}
                            </Field>

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" disabled={isPending} className="flex-1">
                                    {isPending ? "Menyimpan..." : selected ? "Simpan" : "Buat Meja"}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>
                                    Batal
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </SheetContent>
            </Sheet>

            {/* Dialog QR besar */}
            <Dialog open={qrOpen} onOpenChange={setQrOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>QR Code — Meja {selected?.code}</DialogTitle>
                    </DialogHeader>
                    {selected && (
                        <div className="flex flex-col items-center gap-4 py-2">
                            <div className="p-4 bg-white rounded-xl border-2">
                                <QRCodeSVG
                                    id={`qr-large-${selected.code}`}
                                    value={`${baseUrl}/table/${selected.code}`}
                                    size={200}
                                    level="H"
                                    includeMargin
                                />
                            </div>
                            <div className="text-center">
                                <div className="font-semibold">{selected.name}</div>
                                <div className="text-sm text-muted-foreground font-mono mt-1">
                                    /table/{selected.code}
                                </div>
                            </div>
                            <Button
                                className="w-full"
                                onClick={() => downloadQR(selected)}
                            >
                                <Download className="mr-2 h-4 w-4" />
                                Download QR Code
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Confirm Delete */}
            <ConfirmDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title={`Hapus meja "${selected?.code}"?`}
                description="QR code meja ini tidak akan bisa dipakai lagi."
                onConfirm={async () => {
                    if (!selected) return;
                    await deleteMutation.mutateAsync(selected.code);
                    setDeleteOpen(false);
                }}
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}