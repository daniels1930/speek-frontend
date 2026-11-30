import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ShopCatalogSkeleton,
  ShopCatalogView,
  type ShopSearchParams,
} from "@/features/shop";

export const metadata: Metadata = { title: "Shop | Speek" };

interface ShopPageProps {
  searchParams: Promise<ShopSearchParams>;
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <Suspense fallback={<ShopCatalogSkeleton />}>
      <ShopCatalogView searchParamsPromise={searchParams} />
    </Suspense>
  );
}
