import Button from "./button";

type ErrorStateProps = {
  message: string;
  /** Si se pasa, muestra el botón "Try again" */
  onRetry?: () => void;
};

// Estado de error de una lista o página cuando falla la petición al backend
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-box border border-error/40 bg-error/5 p-10 text-center">
      <h3 className="text-lg font-semibold">Something went wrong</h3>
      <p className="max-w-md text-sm text-base-content/70">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
