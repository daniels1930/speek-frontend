import { ChevronLeft, ChevronRight } from "lucide-react";

type NumberedPaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

// Pages to show: first, last, current and its neighbours; the gaps become "…"
function visiblePages(page: number, totalPages: number): (number | "gap")[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push("gap");
    result.push(n);
  });
  return result;
}

// Figma admin pagination: arrows and numbered pages
export default function NumberedPagination({ page, totalPages, onChange }: NumberedPaginationProps) {
  if (totalPages <= 1) return null;

  const box = "flex size-9 items-center justify-center rounded-field text-sm";

  return (
    <nav aria-label="Paginación" className="flex items-center gap-2">
      <button type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => onChange(page - 1)} className={`${box} cursor-pointer hover:bg-base-300 disabled:cursor-not-allowed disabled:opacity-40`}>
        <ChevronLeft aria-hidden size={18} />
      </button>
      {visiblePages(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className={`${box} border border-white/10`}>
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={`${box} cursor-pointer border ${item === page ? "border-base-content bg-base-content font-semibold text-base-100" : "border-white/10 hover:bg-base-300"}`}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" aria-label="Página siguiente" disabled={page === totalPages} onClick={() => onChange(page + 1)} className={`${box} cursor-pointer hover:bg-base-300 disabled:cursor-not-allowed disabled:opacity-40`}>
        <ChevronRight aria-hidden size={18} />
      </button>
    </nav>
  );
}
