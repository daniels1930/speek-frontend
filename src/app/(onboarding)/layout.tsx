import { AuthGuard } from "@/features/auth";

// Onboarding: con sesión, pero sin la barra de navegación (pantalla completa del Figma)
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <main className="flex min-h-screen items-center justify-center p-4">{children}</main>
    </AuthGuard>
  );
}
