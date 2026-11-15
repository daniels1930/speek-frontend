import type { ReactNode } from "react";

type AlertType = "info" | "success" | "warning" | "error";

type AlertProps = {
  type?: AlertType;
  title?: string;
  children: ReactNode;
  className?: string;
};

const TYPE_CLASSES: Record<AlertType, string> = {
  info: "alert-info",
  success: "alert-success",
  warning: "alert-warning",
  error: "alert-error",
};

// Mensaje fijo dentro de la página (por ejemplo, el error de un formulario)
export function Alert({ type = "info", title, children, className = "" }: AlertProps) {
  return (
    <div role="alert" className={`alert alert-soft ${TYPE_CLASSES[type]} ${className}`}>
      <div className="flex flex-col">
        {title && <span className="font-semibold">{title}</span>}
        <span className="text-sm">{children}</span>
      </div>
    </div>
  );
}
