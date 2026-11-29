import { Card } from "@/components/Card";

// Skeleton de /cart mientras hidrata el store y sincroniza con GET /cart/me
export function CartSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading cart">
      <div className="skeleton h-10 w-44 rounded bg-base-200" />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card
            key={idx}
            className="flex items-center justify-between gap-4 p-4"
          >
            <div className="flex flex-1 items-center gap-4">
              <div className="skeleton size-16 shrink-0 rounded-field bg-base-300" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="skeleton h-4 w-44 rounded bg-base-300" />
                <div className="skeleton h-3 w-32 rounded bg-base-300" />
                <div className="skeleton h-4 w-24 rounded bg-base-300" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="skeleton h-7 w-20 rounded-field bg-base-300" />
              <div className="skeleton size-8 rounded-field bg-base-300" />
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <div className="skeleton h-11 w-44 rounded-field bg-base-200" />
      </div>
    </div>
  );
}

// Skeleton de /checkout
export function CheckoutSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-md flex-col items-center gap-6 py-8"
      role="status"
      aria-label="Loading checkout"
    >
      <Card className="flex w-full flex-col gap-5 p-6">
        <div className="skeleton h-6 w-36 rounded bg-base-300" />
        <div className="flex justify-between">
          <div className="skeleton h-4 w-28 rounded bg-base-300" />
          <div className="skeleton h-4 w-24 rounded bg-base-300" />
        </div>
        <div className="border-t border-base-300 pt-4">
          <div className="flex justify-between">
            <div className="skeleton h-5 w-16 rounded bg-base-300" />
            <div className="skeleton h-7 w-32 rounded bg-base-300" />
          </div>
        </div>
        <div className="skeleton h-12 w-full rounded-field bg-base-300" />
      </Card>
    </div>
  );
}
