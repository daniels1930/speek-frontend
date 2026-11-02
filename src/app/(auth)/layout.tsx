"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { session } from "@/shared/lib/session";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    // Si el usuario ya tiene sesión, lo redirige al feed
    if (session.isAuthenticated()) {
      router.replace("/feed");
    }
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      {children}
    </main>
  );
}
