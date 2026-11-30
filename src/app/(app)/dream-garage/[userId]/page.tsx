import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { DreamGarageView } from "@/features/dream-garage";

// Respaldo: la vista cambia el título por el del dueño apenas lo carga
export const metadata: Metadata = { title: "Dream Garage | Speek" };

// Se arma en el cliente con datos del backend: no aplica la validación de navegación instantánea
export const instant = false;

interface PublicDreamGaragePageProps {
  params: Promise<{ userId: string }>;
}

// 13 · Dream Garage / Public view: el Dream Garage de otro usuario
export default function PublicDreamGaragePage({
  params,
}: PublicDreamGaragePageProps) {
  return (
    <Suspense fallback={<LoadingState label="Loading Dream Garage…" />}>
      <PublicDreamGarage params={params} />
    </Suspense>
  );
}

async function PublicDreamGarage({ params }: PublicDreamGaragePageProps) {
  const { userId } = await params;
  return <DreamGarageView userId={userId} />;
}
