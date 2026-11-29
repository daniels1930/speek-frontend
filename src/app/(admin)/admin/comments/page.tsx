import type { Metadata } from "next";
import CommentsModeration from "@/features/admin/components/CommentsModeration";

export const metadata: Metadata = { title: "Moderate comments | Speek" };

export default function ModerateCommentsPage() {
  return <CommentsModeration />;
}
