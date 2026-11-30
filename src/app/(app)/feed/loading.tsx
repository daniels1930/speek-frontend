import { LoadingState } from "@/components";

export default function Loading() {
  // Next muestra este fallback durante la navegación; el feed tiene esqueletos propios al pedir datos.
  return <LoadingState label="Loading community feed..." />;
}
