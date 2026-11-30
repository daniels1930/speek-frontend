import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { EmptyState } from "@/components";

export default function ProductNotFound() {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/shop"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-base-content/70 transition-colors hover:text-base-content"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back to Shop
      </Link>

      <EmptyState
        title="Product not found"
        description="The product you are looking for does not exist or has been removed from the catalog."
        action={
          <Link
            href="/shop"
            className="btn h-11 rounded-field border-0 bg-primary px-5 font-display text-xs font-bold tracking-wider text-primary-content uppercase hover:bg-primary/85"
          >
            Browse all products
          </Link>
        }
      />
    </div>
  );
}
