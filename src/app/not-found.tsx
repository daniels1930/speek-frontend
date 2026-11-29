import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// 404 (Figma "29 · Error 404"): any URL that does not exist, and notFound() calls
export default function NotFound() {
  return (
    <div className="fixed inset-0 overflow-x-hidden overflow-y-auto bg-base-100">
      {/* Car in the bottom-right corner with a red tail-light glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image src="/images/lambo-404.png" alt="" width={800} height={748} priority className="absolute right-0 bottom-0 w-[70vw] max-w-[800px] opacity-80" />
        <span className="absolute right-[-10%] bottom-[-10%] size-[600px] rounded-full bg-primary/25 blur-[120px]" />
      </div>

      <div className="relative flex min-h-full flex-col px-5 py-5 lg:px-10">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="Speek home">
            <Image src="/images/speek-logo.svg" alt="" width={156} height={22} priority className="h-auto w-28 lg:w-32" />
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login" className="btn btn-ghost btn-sm rounded-field">
              Log in
            </Link>
            <Link href="/register" className="btn btn-sm rounded-field border-none bg-base-content text-base-100 hover:bg-base-content/85">
              Create account
            </Link>
          </nav>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <p className="flex items-center gap-2 rounded-full border border-white/20 bg-base-200/60 px-3 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            Error 404 · Page not found
          </p>

          <p
            aria-hidden
            className="mt-6 bg-linear-to-b from-white/90 via-white/70 to-white/30 bg-clip-text font-display text-[130px] leading-none font-bold text-transparent italic lg:text-[260px]"
          >
            404
          </p>

          <div className="-mt-4 w-full max-w-155 rounded-box border border-white/20 bg-base-200/50 p-6 backdrop-blur-xl lg:-mt-10 lg:p-10">
            <h1 className="font-display text-3xl font-bold uppercase italic lg:text-5xl">Wrong turn.</h1>
            <p className="mx-auto mt-4 max-w-md text-base-content/70 lg:text-lg">
              This page took a different road. Let&apos;s get you back to the garage.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link href="/" className="flex h-13 items-center rounded-field bg-base-content px-5 font-semibold text-base-100 hover:bg-base-content/85">
                Back to home
              </Link>
              <Link href="/garage" className="flex items-center gap-2 text-sm font-medium hover:underline">
                Go to my garage <ArrowRight aria-hidden size={14} />
              </Link>
            </div>
          </div>
        </main>

        <footer className="flex flex-wrap justify-center gap-6 text-xs text-base-content/70">
          <span>© 2026 Speek</span>
          <Link href="/help" prefetch={false} className="hover:underline">
            Help
          </Link>
          <Link href="/status" prefetch={false} className="hover:underline">
            Status
          </Link>
          <Link href="/help" prefetch={false} className="hover:underline">
            Report a broken link
          </Link>
        </footer>
      </div>
    </div>
  );
}
