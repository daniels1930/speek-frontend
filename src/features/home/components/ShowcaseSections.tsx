import { Suspense } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components";
import { showcaseService } from "../services/showcase.service";
import type { ShowcaseCardData } from "../types";
import { SECTION, SectionHeader } from "./HomeSections";
import PopularBuildsList from "./PopularBuildsList";
import ShowcaseGrid from "./ShowcaseGrid";

const PAGE_SIZE = 5;

// Server Components: they read the public endpoints on the server and stream inside <Suspense>

export function FeaturedVehicles() {
  return (
    <section className={`${SECTION} py-14`}>
      <SectionHeader
        title="Featured vehicles"
        kicker="Picked by riders"
        description="Cars and motorbikes the community is talking about this week."
        href="/discover"
      />
      <Suspense fallback={<LoadingState label="Loading vehicles…" />}>
        <FeaturedContent />
      </Suspense>
    </section>
  );
}

async function FeaturedContent() {
  let cards: ShowcaseCardData[];
  try {
    cards = await showcaseService.getFeatured(PAGE_SIZE);
  } catch (err) {
    return <ErrorState message={err instanceof Error ? err.message : "Could not load the vehicles."} />;
  }
  if (cards.length === 0) {
    return <EmptyState title="No vehicles yet" description="When riders add their cars and motorbikes, the most saved show up here." />;
  }
  return <ShowcaseGrid cards={cards} layout="featured" />;
}

export function PopularBuilds() {
  return (
    <section className={`${SECTION} py-14`}>
      <SectionHeader
        title="Popular builds"
        kicker="Copy what works"
        description="Step-by-step setups with every part listed, so you can copy what works."
        href="/discover"
      />
      <Suspense fallback={<LoadingState label="Loading builds…" />}>
        <PopularBuildsContent />
      </Suspense>
    </section>
  );
}

async function PopularBuildsContent() {
  let cards: ShowcaseCardData[];
  try {
    cards = await showcaseService.getPopularBuildsOnServer(PAGE_SIZE);
  } catch (err) {
    return <ErrorState message={err instanceof Error ? err.message : "Could not load the builds."} />;
  }
  if (cards.length === 0) {
    return <EmptyState title="No builds yet" description="Builds with logged mods will show up here." />;
  }
  // The first page comes from the server; "Load more builds" runs in the browser
  return <PopularBuildsList initialCards={cards} pageSize={PAGE_SIZE} />;
}
