// app/(auth)/layout.tsx
// Layout sederhana untuk halaman login — tanpa sidebar/header admin
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
      {children}
    </div>
  );
}