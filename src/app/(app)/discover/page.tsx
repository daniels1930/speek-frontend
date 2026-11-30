import type { Metadata } from "next";
import DiscoverHome from "@/features/discover/components/DiscoverHome";

export const metadata: Metadata = { title: "Discover | Speek" };
export const instant = false;

export default function DiscoverPage() {
  return <DiscoverHome />;
}
