"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ShopPaginationProps {
  currentPage: number;
  totalPages: number;
}

// Paginación inferior por páginas (< 1 2 3 4 >) sincronizada con ?page= en la URL
export default function ShopPagination({
  currentPage,
  totalPages,
}: ShopPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  if (totalPages <= 1) return null;

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Shop pagination"
      className={`mt-4 flex items-center justify-center gap-2 ${
        isPending ? "opacity-70" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="btn btn-ghost btn-square size-8 min-h-8 rounded-field text-base-content/70 hover:bg-base-300 disabled:opacity-30"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => goToPage(page)}
            aria-current={isActive ? "page" : undefined}
            className={`flex size-8 cursor-pointer items-center justify-center rounded-field text-xs font-bold transition-colors ${
              isActive
                ? "bg-base-content text-base-100"
                : "border border-base-300 bg-base-200 text-base-content/70 hover:bg-base-300 hover:text-base-content"
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="btn btn-ghost btn-square size-8 min-h-8 rounded-field text-base-content/70 hover:bg-base-300 disabled:opacity-30"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
