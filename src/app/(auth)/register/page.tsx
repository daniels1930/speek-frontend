import Image from "next/image";
import RegisterForm from "@/features/auth/components/RegisterForm";
import RegisterVideo from "@/features/auth/components/RegisterVideo";

// Same structure as the login page: video background, big title on the left, glass card on the right
export default function RegisterPage() {
  return (
    // fixed: the background covers the whole screen, ignoring the auth layout padding
    <div className="fixed inset-0 overflow-y-auto bg-base-100">
      {/* fixed: the background stays still while the form scrolls */}
      <div className="fixed inset-0">
        <RegisterVideo />
        {/* Soft wine-red glow only in the bottom-left corner, near the title */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgb(74_14_26/0.55)_0%,rgb(74_14_26/0.2)_35%,transparent_60%)]" />
        {/* Mobile has no glass card, so the form needs a dark layer to stay readable */}
        <div className="absolute inset-0 bg-base-100/65 lg:hidden" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-7xl flex-col gap-6 px-5 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-4">
        <section className="flex flex-col items-center gap-5 text-center lg:items-start lg:self-stretch lg:text-left">
          <Image src="/images/speek-logo.svg" alt="Speek" width={241} height={34} className="h-6 w-auto lg:h-8.5" priority />
          <div className="flex flex-col items-center gap-4 lg:mt-auto lg:mb-auto lg:items-start">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
              <span className="size-2 rounded-full bg-primary" />
              Sign up
            </p>
            <h1 className="bg-linear-to-b from-white/85 via-white/35 to-[#ffccd6]/45 bg-clip-text text-[32px] leading-[0.92] font-bold tracking-[-0.01em] text-transparent uppercase italic [-webkit-text-stroke:1px_var(--color-base-content)] lg:text-[76px]">
              Join <br className="hidden lg:block" />
              Speek.
            </h1>
            <p className="max-w-[480px] text-sm text-base-content/70 lg:text-base">
              Create your profile, add your car or motorbike and follow people who ride like you.
            </p>
          </div>
        </section>

        {/* Glass card on desktop (translucent fill, light border, blur); on mobile the form sits on the photo */}
        <div className="w-full shrink-0 lg:max-w-[420px] lg:rounded-box lg:border lg:border-white/20 lg:bg-base-200/22 lg:bg-linear-to-b lg:from-white/10 lg:via-white/3 lg:to-white/6 lg:px-7 lg:py-5 lg:shadow-[0_24px_60px_rgb(0_0_0/0.45)] lg:backdrop-blur-[28px]">
          <RegisterForm />
        </div>
      </div>

      <p className="absolute right-5 bottom-5 hidden text-xs font-medium text-base-content/70 lg:block">
        © 2026 Speek · Terms · Privacy
      </p>
    </div>
  );
}
