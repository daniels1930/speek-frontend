"use client";

import { Avatar, Pagination } from "@/components";

// Página de pruebas: aquí se ve cada componente con sus variantes. Se borra antes de la entrega
export default function SandboxPage() {
  return (
    <main className="flex flex-col gap-8 p-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Avatar</h2>
        <div className="flex items-center gap-4">
          <Avatar name="Marco Rojas" size="xs" />
          <Avatar name="Marco Rojas" size="sm" />
          <Avatar name="Marco Rojas" />
          <Avatar name="Marco Rojas" size="lg" />
          <Avatar name="Marco Rojas" size="xl" />
          <Avatar name="Marco Rojas" src="https://picsum.photos/100" size="lg" />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Pagination</h2>
        <div className="flex flex-wrap items-start gap-8">
          <Pagination shown={10} total={48} hasMore onLoadMore={() => {}} />
          <Pagination shown={20} total={48} hasMore isLoading onLoadMore={() => {}} />
          <Pagination shown={48} total={48} hasMore={false} onLoadMore={() => {}} />
        </div>
      </section>
    </main>
  );
}
