import type { OrderStatus } from "../types";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  "data-testid"?: string;
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass:
      "border-[#ffb800]/40 bg-[#ffb800]/15 text-[#ffb800]",
    dotClass: "bg-[#ffb800]",
  },
  completed: {
    label: "Completed",
    badgeClass:
      "border-[#00c866]/40 bg-[#00c866]/15 text-[#00c866]",
    dotClass: "bg-[#00c866]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass:
      "border-[#71717a]/45 bg-[#71717a]/15 text-[#a1a1aa]",
    dotClass: "bg-[#71717a]",
  },
};

// Badge de estado del pedido con los colores del sistema de diseño: pending #ffb800, completed #00c866, cancelled #71717a
export default function OrderStatusBadge({
  status,
  "data-testid": dataTestId,
}: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;

  return (
    <span
      data-testid={dataTestId}
      className={`inline-flex h-7 items-center gap-1.5 rounded-field border px-2.5 text-xs font-semibold tracking-wider uppercase ${config.badgeClass}`}
    >
      <span
        className={`size-1.5 rounded-full ${config.dotClass}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
