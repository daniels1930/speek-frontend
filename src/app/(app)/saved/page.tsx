import type { Metadata } from "next";
import SavedPostsView from "@/features/saved-posts/components/SavedPostsView";

export const metadata: Metadata = { title: "Saved posts | Speek" };
export const instant = false;

export default function SavedPostsPage() {
  return <SavedPostsView />;
}
