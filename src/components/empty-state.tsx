import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description?: string;
  /** Botón o enlace opcional, por ejemplo "Add your first vehicle" */
  action?: ReactNode;
};

// Estado vacío de una lista o página
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 p-10 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-md text-sm text-base-content/70">{description}</p>}
      {action}
    </div>
  );
}
