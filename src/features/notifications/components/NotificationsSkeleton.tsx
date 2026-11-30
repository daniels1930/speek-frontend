import { Card } from "@/components/Card";

// Skeleton de la página /notifications para loading.tsx y <Suspense>
export function NotificationsSkeleton() {
  return (
    <div
      className="flex flex-col gap-8"
      role="status"
      aria-label="Loading notifications"
    >
      <div className="flex flex-col gap-4">
        <div className="skeleton h-1 w-14 rounded-full bg-base-200" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="skeleton h-11 w-72 rounded bg-base-200" />
            <div className="skeleton h-5 w-96 max-w-full rounded bg-base-200" />
          </div>
          <div className="skeleton h-10 w-40 rounded-field bg-base-200" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Card
            key={idx}
            className="flex items-center justify-between gap-4 p-4"
          >
            <div className="flex flex-1 items-center gap-4">
              <div className="skeleton size-11 shrink-0 rounded-full bg-base-300" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="skeleton h-4 w-3/4 max-w-md rounded bg-base-300" />
                <div className="skeleton h-3 w-24 rounded bg-base-300" />
              </div>
            </div>
            <div className="skeleton size-2.5 rounded-full bg-base-300" />
          </Card>
        ))}
      </div>
    </div>
  );
}
