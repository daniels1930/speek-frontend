import { Card } from "@/components/Card";

export default function SettingsSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading settings"
    >
      {/* Left-aligned title skeleton */}
      <header className="mb-8 flex flex-col items-start gap-2">
        <div className="h-1 w-12 rounded-full bg-primary" />
        <div className="skeleton h-10 w-44 rounded-md bg-base-200" />
        <div className="skeleton h-4 w-72 rounded-md bg-base-200" />
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-3">
          <Card className="border border-white/10 bg-base-200/90 p-3">
            <div className="flex flex-row gap-2 lg:flex-col">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="skeleton h-10 w-28 rounded-field bg-base-300 lg:w-full"
                />
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-9">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="border border-white/10 bg-base-200/90 p-6"
            >
              <div className="flex flex-col gap-4">
                <div className="skeleton h-6 w-36 rounded bg-base-300" />
                <div className="skeleton h-4 w-64 rounded bg-base-300" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="skeleton h-13 w-full rounded-field bg-base-300" />
                  <div className="skeleton h-13 w-full rounded-field bg-base-300" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
