import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreatePostForm } from "@/features/feed";

export const metadata: Metadata = { title: "Create post | Speek" };

// La página es privada; se excluye de la validación de navegación instantánea.
export const instant = false;

export default function CreatePostPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <header className="flex flex-col items-start gap-2">
        <Link
          href="/feed"
          className="-ml-3 flex h-9 items-center gap-2 rounded-field px-3 text-sm font-semibold transition-colors hover:bg-base-content/10"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to feed
        </Link>
        <span className="h-1 w-14 rounded-full bg-primary" />
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
          Create post
        </h1>
        <p className="text-lg leading-7 text-base-content/70">
          Share an update with the community.
        </p>
      </header>
      <CreatePostForm />
    </div>
  );
}
