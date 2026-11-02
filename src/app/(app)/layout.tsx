import AuthGuard from "@/features/auth/components/AuthGuard";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      {/* Espacio para conectar <Navbar /> en el paso "Conecta tu parte" */}
      <main className="mx-auto w-full max-w-4xl p-6">{children}</main>
    </AuthGuard>
  );
}
