"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { session } from "@/shared/lib/session";

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();

  useEffect(() => {
    // Si no hay sesión, redirige al login
    if (!session.isAuthenticated()) {
      router.replace("/login");
    }
  }, [router]);

  return <>{children}</>;
}
