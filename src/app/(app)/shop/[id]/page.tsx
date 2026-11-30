import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ProductDetailSkeleton,
  ProductDetailView,
} from "@/features/shop";

export const metadata: Metadata = { title: "Product detail | Speek" };

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailView paramsPromise={params} />
    </Suspense>
  );
}
