import { SessionMenu } from "@/features/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Temporary header until Sofia's Navbar lands; then SessionMenu goes in its userMenu prop */}
      <header className="flex justify-end px-6 py-4">
        <SessionMenu />
      </header>
      <main className="mx-auto w-full max-w-4xl p-6">{children}</main>
    </>
  );
}
