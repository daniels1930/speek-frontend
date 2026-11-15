type PagePlaceholderProps = {
  title: string;
  owner: string;
  branch: string;
};

// Página reservada en la preparación del repo: su dueña la reemplaza en su rama
export function PagePlaceholder({ title, owner, branch }: PagePlaceholderProps) {
  return (
    <section className="flex flex-col items-center gap-2 rounded-box border border-dashed border-base-300 p-12 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-base-content/70">
        Coming soon · {owner} · <code>{branch}</code>
      </p>
    </section>
  );
}
