"use client";

import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/error-state";

interface ShopErrorRetryProps {
  message: string;
}

// Envuelve ErrorState en cliente para poder reintentar la carga del Server Component con router.refresh()
export default function ShopErrorRetry({ message }: ShopErrorRetryProps) {
  const router = useRouter();

  return <ErrorState message={message} onRetry={() => router.refresh()} />;
}
