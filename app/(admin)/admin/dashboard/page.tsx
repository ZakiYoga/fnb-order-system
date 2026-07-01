import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard — Warung Kita" };

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <DynamicBreadcrumb />

            <PageHeader
                title="Dashboard"
                description="Ringkasan aktivitas restoran hari ini"
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Placeholder cards — diisi di Sesi 2 */}
                {["Total Orders", "Pendapatan", "Meja Aktif", "Item Pending"].map((label) => (
                    <div
                        key={label}
                        className="rounded-xl border bg-card text-card-foreground shadow-sm p-6"
                    >
                        <p className="text-sm font-medium text-muted-foreground">{label}</p>
                        <p className="text-2xl font-bold mt-2">—</p>
                    </div>
                ))}
            </div>
        </div>
    );
}