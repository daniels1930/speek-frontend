import { Card } from "@/components/Card";

// Skeleton de la lista de pedidos /orders para loading.tsx y estado inicial
export function OrdersListSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading orders"
    >
      <div className="flex flex-col gap-4">
        <div className="skeleton h-1 w-14 rounded-full bg-base-200" />
        <div className="skeleton h-11 w-56 rounded bg-base-200" />
        <div className="skeleton h-5 w-80 max-w-full rounded bg-base-200" />
      </div>

      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card
            key={idx}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-4">
              <div className="skeleton size-12 shrink-0 rounded-field bg-base-300" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="skeleton h-5 w-32 rounded bg-base-300" />
                  <div className="skeleton h-6 w-20 rounded-field bg-base-300" />
                </div>
                <div className="skeleton h-4 w-48 rounded bg-base-300" />
                <div className="skeleton h-3 w-36 rounded bg-base-300" />
              </div>
            </div>
            <div className="skeleton h-7 w-28 rounded bg-base-300" />
          </Card>
        ))}
      </div>
    </div>
  );
}

// Skeleton del detalle del pedido /orders/[id]
export function OrderDetailSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading order detail"
    >
      <div className="skeleton h-5 w-32 rounded bg-base-200" />

      <div className="flex flex-col gap-4">
        <div className="skeleton h-1 w-14 rounded-full bg-base-200" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="skeleton h-10 w-60 rounded bg-base-200" />
            <div className="skeleton h-4 w-44 rounded bg-base-200" />
          </div>
          <div className="skeleton h-7 w-24 rounded-field bg-base-200" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Card
              key={idx}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="flex flex-1 items-center gap-4">
                <div className="skeleton size-16 shrink-0 rounded-field bg-base-300" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="skeleton h-4 w-44 rounded bg-base-300" />
                  <div className="skeleton h-3 w-28 rounded bg-base-300" />
                </div>
              </div>
              <div className="skeleton h-5 w-24 rounded bg-base-300" />
            </Card>
          ))}
        </div>

        <div className="lg:col-span-4">
          <Card className="flex flex-col gap-4 p-6">
            <div className="skeleton h-6 w-36 rounded bg-base-300" />
            <div className="skeleton h-4 w-full rounded bg-base-300" />
            <div className="skeleton h-8 w-full rounded bg-base-300" />
          </Card>
        </div>
      </div>
    </div>
  );
}
