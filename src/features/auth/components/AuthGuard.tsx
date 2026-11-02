"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { session } from "@/shared/lib/session";

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Si no hay token en localStorage, redirige al login
    if (!session.isAuthenticated()) {
      router.replace("/login");
      return;
    }

    setIsReady(true);
  }, [router]);

  // Evita mostrar el contenido privado antes de verificar la sesión
  if (!isReady) {
    return null;
  }

  return <>{children}</>;
}
