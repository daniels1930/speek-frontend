type LoadingStateProps = {
  label?: string;
};

// Estado de carga de una lista o página (también sirve dentro de loading.tsx)
export function LoadingState({ label = "Loading…" }: LoadingStateProps) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 p-10 text-base-content/70">
      <span className="loading loading-spinner loading-md" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
