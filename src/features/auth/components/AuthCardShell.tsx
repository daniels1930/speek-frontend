import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthCardShellProps = {
  children: ReactNode;
};

// Blurred circles of the Figma background (gray bokeh with one red light on the right)
const BLOBS = [
  "left-[3%] top-[5%] size-[min(45vw,620px)] bg-white/14",
  "left-[16%] bottom-[8%] size-[min(22vw,300px)] bg-white/8",
  "left-[37%] bottom-[-6%] size-[min(14vw,190px)] bg-white/8",
  "right-[19%] top-[8%] size-[min(11vw,150px)] bg-white/16",
  "right-[2%] top-[22%] size-[min(26vw,360px)] bg-primary/40",
  "right-[6%] bottom-[2%] size-[min(30vw,420px)] bg-white/10",
];

// Shared layout for forgot / reset password: logo, bokeh background, glass card and © line
export default function AuthCardShell({ children }: AuthCardShellProps) {
  return (
    // fixed: covers the auth layout padding, like the login and register pages
    <div className="fixed inset-0 overflow-y-auto bg-base-100">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {BLOBS.map((classes) => (
          <span key={classes} className={`absolute rounded-full blur-[70px] ${classes}`} />
        ))}
      </div>

      <div className="relative flex min-h-full flex-col px-5 py-6 lg:px-14 lg:py-10">
        <Link href="/" aria-label="Speek home" className="self-center lg:self-start">
          <Image src="/images/speek-logo.svg" alt="Speek" width={241} height={34} className="h-5 w-auto lg:h-6" priority />
        </Link>

        {/* The auth layout already renders <main>, so this is a div */}
        <div className="flex flex-1 items-center justify-center py-10">
          {/* Glass card: translucent fill, light border and blur, as in the Figma */}
          <div className="w-full max-w-[520px] rounded-[28px] border border-white/12 bg-linear-to-b from-white/8 to-white/2 px-6 py-10 shadow-[0_24px_60px_rgb(0_0_0/0.45)] backdrop-blur-[28px] sm:px-20 sm:py-12">
            <SpeekLoader />
            {children}
          </div>
        </div>

        <p className="text-center text-xs text-base-content/60">© 2026 Speek · Terms · Privacy</p>
      </div>
    </div>
  );
}

// Small ring of dots with a red one, the brand mark at the top of each card
function SpeekLoader() {
  const dots = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    return { x: 12 + Math.cos(angle) * 9, y: 12 + Math.sin(angle) * 9, isRed: index === 0 };
  });

  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mx-auto mb-10 size-8">
      {dots.map((dot, index) => (
        <circle
          key={index}
          cx={dot.x}
          cy={dot.y}
          r={dot.isRed ? 2 : 1.4}
          className={dot.isRed ? "fill-primary" : "fill-base-content/60"}
        />
      ))}
    </svg>
  );
}
