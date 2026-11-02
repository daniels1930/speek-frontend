interface PaginationProps {
  /** Cantidad de elementos que ya se ven en pantalla */
  shown: number;
  /** Total de elementos que hay en el backend */
  total: number;
  /** Si quedan más elementos por cargar. Sin más, se oculta el botón */
  hasMore: boolean;
  /** Muestra el botón cargando y evita más clics */
  isLoading?: boolean;
  /** Texto del botón. Por defecto, "Load more" */
  label?: string;
  /** Se ejecuta al presionar el botón */
  onLoadMore: () => void;
}

export default function Pagination({
  shown,
  total,
  hasMore,
  isLoading = false,
  label = "Load more",
  onLoadMore,
}: PaginationProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {hasMore && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={isLoading}
          className="btn btn-outline h-13 border-base-300 bg-base-content/6 px-5 text-[15px] leading-5 font-semibold tracking-[0.15px] text-base-content active:scale-[0.98]"
        >
          {isLoading && <span className="loading loading-spinner loading-sm" />}
          {label}
        </button>
      )}
      <p className="text-xs font-medium tracking-[0.12px] text-base-content/70">
        Showing {shown} of {total}
      </p>
    </div>
  );
}
