"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components";

export default function NotFound() {
  const router = useRouter();

  function handleGoBack() {
    // Si abrieron el link directamente no hay a dónde volver: va al inicio
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-base-100">
      <Image src="/images/login-bg.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-base-100/95 via-base-100/80 to-base-100/50" />
      <div className="absolute inset-0 bg-linear-to-b from-base-100/70 via-transparent to-base-100/95" />

      <div className="relative flex min-h-full flex-col px-5 py-6 lg:px-12">
        <Link href="/" aria-label="Speek home" className="w-fit">
          <Image src="/images/speek-logo.svg" alt="" width={156} height={22} priority />
        </Link>

        <main className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <p className="flex items-center gap-2 rounded-full border border-white/20 bg-base-200/60 px-3 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            Error 404 · Page not found
          </p>

          <h1
            aria-hidden="true"
            className="mt-6 bg-linear-to-br from-white/90 via-white/60 to-white/20 bg-clip-text text-[120px] leading-none font-bold text-transparent italic lg:text-[260px]"
          >
            404
          </h1>

          <div className="w-full max-w-155 rounded-box border border-white/20 bg-base-200/60 p-6 backdrop-blur-xl lg:-mt-6 lg:p-10">
            <h2 className="text-3xl font-bold uppercase italic lg:text-5xl">Wrong turn.</h2>
            <p className="mx-auto mt-4 max-w-md text-base-content/70 lg:text-lg">
              This page isn&apos;t here yet. Let&apos;s get you back on the road.
            </p>
            <div className="mt-6 flex justify-center">
              <Button size="lg" onClick={handleGoBack}>
                Go back
              </Button>
            </div>
          </div>
        </main>

        <p className="text-center text-xs font-medium text-base-content/70">© 2026 Speek</p>
      </div>
    </div>
  );
}
