import { Heart } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/empty-state";
import type { ProductReview } from "../types";

interface ProductReviewsProps {
  reviews?: ProductReview[];
}

// Sección "REVIEWS" de solo lectura. Como el backend no tiene reseñas de producto, muestra EmptyState
export default function ProductReviews({ reviews = [] }: ProductReviewsProps) {
  return (
    <section aria-labelledby="reviews-heading" className="flex flex-col gap-4">
      <h2
        id="reviews-heading"
        className="font-display text-lg font-bold tracking-wider text-base-content uppercase"
      >
        REVIEWS
      </h2>

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="There are no product reviews available for this item yet."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((review) => (
            <Card key={review.id} className="flex flex-col gap-2 p-4">
              <div className="flex items-start gap-3">
                <Avatar
                  name={review.author_name}
                  src={review.author_avatar ?? null}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-base-content">
                    {review.author_name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-base-content/75">
                    {review.content}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pl-11 text-[11px] text-base-content/60">
                <Heart className="size-3" aria-hidden="true" />
                <span>{review.likes_count ?? 0}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
