import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import LandingStyles from "./landing/LandingStyles";

const BRANDS = ["Porsche", "BMW", "Ducati", "Audi", "Yamaha", "Ford", "Kawasaki"];

const STATS = [
  { value: "12K+", label: "Riders" },
  { value: "3.4K", label: "Builds" },
  { value: "40+", label: "Groups" },
];

/** Shared section width: 1568 px in the Figma, with the page gutter */
export const SECTION = "mx-auto w-full max-w-392 px-5 lg:px-14";

export function BrandsStrip() {
  return (
    <ul
      aria-label="Brands in the community"
      className={`${SECTION} flex flex-wrap justify-center gap-x-12 gap-y-4 py-14 lg:justify-between`}
    >
      {BRANDS.map((brand) => (
        <li key={brand} className="font-display text-xl font-semibold tracking-[0.18em] text-base-content/35 uppercase">
          {brand}
        </li>
      ))}
    </ul>
  );
}

export function AboutSection({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`${SECTION} flex flex-col gap-10 py-14 lg:flex-row lg:items-center lg:justify-between`}>
      <div className="flex max-w-[560px] flex-col gap-4">
        <h2 className="font-display text-5xl font-bold uppercase italic lg:text-[68px] lg:leading-none">About us</h2>
        {compact ? (
          <p className="text-sm text-base-content/70">The digital garage for car and motorbike people.</p>
        ) : (
          <>
            <p className="text-base text-base-content/75">
              Speek is the digital garage for car and motorbike people. Log every mod, show your build and meet riders who
              get it.
            </p>
            <Link href="/register" className="flex w-fit items-center gap-2 text-sm font-medium hover:underline">
              More about us <ArrowRight aria-hidden size={14} />
            </Link>
          </>
        )}
      </div>

      <dl className="flex gap-10 lg:gap-16">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-2">
            <dt className="text-[11px] font-semibold tracking-[0.14em] text-base-content/70 uppercase">{stat.label}</dt>
            <dd className="font-display text-5xl font-bold italic lg:text-[64px] lg:leading-none">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type SectionHeaderProps = {
  title: string;
  kicker: string;
  description: string;
  href: string;
};

// "FEATURED VEHICLES / Picked by riders / ..." with "View all" on the right
export function SectionHeader({ title, kicker, description, href }: SectionHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-[620px] flex-col gap-2">
        <h2 className="font-display text-4xl font-bold uppercase italic lg:text-[68px] lg:leading-none">{title}</h2>
        <p className="text-2xl text-base-content/60">{kicker}</p>
        <p className="text-sm text-base-content/75">{description}</p>
      </div>
      <Link href={href} className="flex items-center gap-2 text-sm font-medium hover:underline">
        View all <ArrowRight aria-hidden size={14} />
      </Link>
    </div>
  );
}

type ReadyCtaProps = {
  text: string;
  action: ReactNode;
};

// Big closing call to action: READY / TO SHOW (red) / YOURS?. The red glow drifts and the glass shapes float behind
export function ReadyCta({ text, action }: ReadyCtaProps) {
  return (
    <section className={`${SECTION} relative isolate flex flex-col items-center gap-8 overflow-hidden py-24 text-center`}>
      <LandingStyles />
      <span aria-hidden className="speek-drift absolute inset-x-0 top-1/4 -z-10 mx-auto h-[420px] max-w-[900px] rounded-full bg-primary/25 blur-[120px]" />
      <span
        aria-hidden
        className="speek-float absolute top-[30%] left-1/2 -z-10 h-[170px] w-[min(440px,70vw)] rounded-full border border-white/15 bg-linear-to-br from-white/15 via-white/3 to-white/10 backdrop-blur-[2px]"
      />
      <span
        aria-hidden
        className="speek-float-slow absolute top-[18%] left-[12%] -z-10 hidden size-[110px] rounded-[34px] border border-white/15 bg-linear-to-br from-white/20 via-transparent to-white/10 shadow-[0_20px_40px_rgb(0_0_0/0.5)] backdrop-blur-[3px] lg:block"
      />
      <h2 className="font-display text-[clamp(56px,10vw,118px)] leading-[0.9] font-bold uppercase italic">
        <span className="block lg:-translate-x-[18%]">Ready</span>
        <span className="block text-primary">To show</span>
        <span className="block lg:translate-x-[22%]">Yours?</span>
      </h2>
      <p className="max-w-[520px] text-base text-base-content/75">{text}</p>
      {action}
    </section>
  );
}

/** White Figma button used as a link (Create account, Go to my garage...) */
export function LinkButton({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "dark" }) {
  return (
    <Link
      href={href}
      className={`speek-glow flex h-14 items-center rounded-field px-6 text-[15px] font-semibold transition active:scale-[0.98] lg:h-16 ${
        variant === "primary"
          ? "bg-base-content text-base-100 hover:bg-base-content/85"
          : "bg-base-200/80 text-base-content backdrop-blur hover:bg-base-300"
      }`}
    >
      {children}
    </Link>
  );
}
