"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { session } from "@/shared/lib/session";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Con sesión va al feed; sin sesión va al login
    if (session.isAuthenticated()) {
      router.replace("/feed");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return null;
}
