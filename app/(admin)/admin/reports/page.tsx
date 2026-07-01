import { PageHeader } from "@/components/admin/page-header";
export const metadata = { title: "Laporan — Warung Kita" };
export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Laporan" description="Analitik dan laporan penjualan" />
      <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        Chart dan laporan akan ditampilkan di sini — Sesi 2
      </div>
    </div>
  );
}