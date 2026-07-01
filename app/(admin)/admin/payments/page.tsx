import { PageHeader } from "@/components/admin/page-header";
export const metadata = { title: "Payments — Warung Kita" };
export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Riwayat dan status pembayaran" />
      <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        Tabel payments akan ditampilkan di sini — Sesi 2
      </div>
    </div>
  );
}