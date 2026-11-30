import { Card } from "@/components/Card";

// Skeleton de la grilla 3x3 de /shop para loading.tsx y <Suspense>
export function ShopCatalogSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading shop catalog">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full max-w-2xl items-center gap-2.5">
            <div className="skeleton h-11 flex-1 rounded-field bg-base-200" />
            <div className="skeleton size-11 rounded-field bg-base-200" />
            <div className="skeleton size-11 rounded-field bg-base-200" />
          </div>
          <div className="skeleton h-10 w-28 rounded-field bg-base-200" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton h-7 w-20 rounded-field bg-base-200"
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <Card key={idx} className="flex flex-col">
            <div className="skeleton aspect-16/10 w-full rounded-none bg-base-300/70" />
            <div className="flex flex-col gap-2.5 p-4">
              <div className="skeleton h-3 w-20 rounded bg-base-300" />
              <div className="skeleton h-5 w-3/4 rounded bg-base-300" />
              <div className="skeleton h-3.5 w-12 rounded bg-base-300" />
              <div className="mt-2 flex items-center justify-between">
                <div className="skeleton h-4 w-24 rounded bg-base-300" />
                <div className="skeleton h-8 w-24 rounded-field bg-base-300" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Skeleton de la vista de detalle /shop/[id] para loading.tsx y <Suspense>
export function ProductDetailSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading product detail">
      <div className="skeleton h-5 w-16 rounded bg-base-200" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <div className="skeleton aspect-16/10 w-full rounded-box bg-base-200" />
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="skeleton aspect-16/10 w-full rounded-field bg-base-200"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="flex flex-col gap-4">
            <div className="skeleton h-9 w-3/4 rounded bg-base-200" />
            <div className="skeleton h-20 w-full rounded bg-base-200" />
            <div className="flex gap-2">
              <div className="skeleton h-7 w-16 rounded-field bg-base-200" />
              <div className="skeleton h-7 w-24 rounded-field bg-base-200" />
              <div className="skeleton h-7 w-24 rounded-field bg-base-200" />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="skeleton ml-auto h-10 w-44 rounded bg-base-200" />
            <div className="skeleton h-13 w-full rounded-field bg-base-200" />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="skeleton h-6 w-28 rounded bg-base-200" />
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="skeleton h-20 w-full rounded-box bg-base-200" />
          ))}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="skeleton h-6 w-48 rounded bg-base-200" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton h-20 w-full rounded-box bg-base-200" />
          ))}
        </div>
      </div>
    </div>
  );
}
