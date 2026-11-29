import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Navbar } from "@/components";
import {
  AboutSection,
  BrandsStrip,
  FeaturedVehicles,
  HeroSection,
  LinkButton,
  PopularBuilds,
  ReadyCta,
  RedirectIfAuthenticated,
} from "@/features/home";

export const metadata: Metadata = {
  title: "Speek · The garage for car and motorbike people",
  description: "Show your car or motorbike, log every mod and follow riders who ride like you.",
};

const PUBLIC_LINKS = [
  { label: "Discover", href: "/discover" },
  { label: "Community", href: "/feed" },
  { label: "Shop", href: "/shop" },
];

// Public landing (Figma 00 · Landing). Server Component: only the redirect and the cards' photos run in the browser
export default function LandingPage() {
  return (
    <>
      <RedirectIfAuthenticated />
      <Navbar
        links={PUBLIC_LINKS}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn btn-ghost btn-sm rounded-field">
              Log in
            </Link>
            <Link href="/register" className="btn btn-sm rounded-field border-none bg-base-content text-base-100 hover:bg-base-content/85">
              Create account
            </Link>
          </div>
        }
      />

      <main className="flex flex-col overflow-x-clip">
        <HeroSection
          actions={
            <>
              <LinkButton href="/register">Create account</LinkButton>
              <LinkButton href="/login" variant="dark">
                Log in
              </LinkButton>
            </>
          }
        />
        <BrandsStrip />
        <AboutSection />
        <FeaturedVehicles />
        <PopularBuilds />
        <ReadyCta
          text="Create your account, add your car or motorbike and meet people who ride like you."
          action={<LinkButton href="/register">Create account</LinkButton>}
        />
      </main>

      <Footer />
    </>
  );
}
