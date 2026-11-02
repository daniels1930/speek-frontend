"use client";

import { Avatar, Button, InputPassword, InputText, Pagination } from "@/components";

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

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Button</h2>
        {(["primary", "secondary", "outline"] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-4">
            <Button variant={variant} size="sm">Button</Button>
            <Button variant={variant}>Button</Button>
            <Button variant={variant} size="lg">Button</Button>
            <Button variant={variant} isLoading>Button</Button>
            <Button variant={variant} disabled>Button</Button>
          </div>
        ))}
      </section>

      <section className="flex max-w-sm flex-col gap-4">
        <h2 className="text-xl font-semibold">InputText and InputPassword</h2>
        <InputText label="Username or email" placeholder="juanp or juan@speek.app" />
        <InputText label="Username or email" defaultValue="juanp" error="This field is required." />
        <InputText label="Username or email" placeholder="juanp" disabled />
        <InputPassword placeholder="Your password" />
        <InputPassword defaultValue="wrongpass" error="Wrong username, email or password. Try again." />
        <InputPassword placeholder="Your password" disabled />
      </section>
    </main>
  );
}
