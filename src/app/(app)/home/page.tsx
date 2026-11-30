import type { Metadata } from "next";
import {
  AboutSection,
  BrandsStrip,
  FeaturedVehicles,
  HeroSection,
  LatestPosts,
  LinkButton,
  PopularBuilds,
  ReadyCta,
} from "@/features/home";

export const metadata: Metadata = { title: "Home | Speek" };

// Home after login (Figma 01 · Home). The app layout already adds the navbar with the user menu and the footer
export default function HomePage() {
  return (
    <div className="-mx-4 -mb-10 flex flex-col overflow-x-clip lg:-mx-8">
      <HeroSection
        fullBleed
        actions={
          <>
            <LinkButton href="/garage">Go to my garage</LinkButton>
            <LinkButton href="/posts/new" variant="dark">
              New post
            </LinkButton>
          </>
        }
      />
      <BrandsStrip />
      <AboutSection compact />
      <FeaturedVehicles />
      <PopularBuilds />
      <LatestPosts />
      <ReadyCta
        text="Add your car or motorbike, log every mod and share it with people who ride like you."
        action={<LinkButton href="/garage/new">Add a vehicle</LinkButton>}
      />
    </div>
  );
}
