import { PageHeader } from "@/components/admin/page-header";
export const metadata = { title: "Pengaturan — Warung Kita" };
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Pengaturan" description="Konfigurasi aplikasi restoran" />
      <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        Form pengaturan akan ditampilkan di sini — Sesi 2
      </div>
    </div>
  );
}