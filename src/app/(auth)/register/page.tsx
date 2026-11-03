import Image from "next/image";
import RegisterForm from "@/features/auth/components/RegisterForm";

// Same structure as the login page: photo background, big title on the left, glass card on the right
export default function RegisterPage() {
  return (
    // fixed: the background covers the whole screen, ignoring the auth layout padding
    <div className="fixed inset-0 overflow-y-auto bg-base-100">
      <Image src="/images/login-bg.jpg" alt="" fill priority className="object-cover" />
      {/* Figma fade: dark on the left and bottom, with a soft red glow */}
      <div className="absolute inset-0 bg-linear-to-r from-base-100/90 via-base-100/50 to-base-100/40" />
      <div className="absolute inset-0 bg-linear-to-b from-base-100/70 via-transparent to-base-100/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_100%,--alpha(var(--color-primary)/20%),transparent_45%)]" />

      <div className="relative mx-auto flex min-h-full w-full max-w-7xl flex-col gap-10 px-5 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-14">
        <section className="flex flex-col items-center gap-5 text-center lg:items-start lg:self-stretch lg:text-left">
          <Image src="/images/speek-logo.svg" alt="Speek" width={241} height={34} className="h-6 w-auto lg:h-8.5" priority />
          <div className="flex flex-col items-center gap-4 lg:mt-auto lg:mb-auto lg:items-start">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
              <span className="size-2 rounded-full bg-primary" />
              Sign up
            </p>
            <h1 className="bg-linear-to-b from-white/85 via-white/35 to-[#ffccd6]/45 bg-clip-text text-[40px] leading-[0.92] font-bold tracking-[-0.01em] text-transparent uppercase italic [-webkit-text-stroke:1px_var(--color-base-content)] lg:text-[150px]">
              Join <br className="hidden lg:block" />
              Speek.
            </h1>
            <p className="max-w-[480px] text-sm text-base-content/70 lg:text-lg">
              Create your profile, add your car or motorbike and follow people who ride like you.
            </p>
          </div>
        </section>

        {/* Glass card on desktop (translucent fill, light border, blur); on mobile the form sits on the photo */}
        <div className="w-full shrink-0 lg:max-w-[420px] lg:rounded-box lg:border lg:border-white/20 lg:bg-base-200/22 lg:bg-linear-to-b lg:from-white/10 lg:via-white/3 lg:to-white/6 lg:p-8 lg:shadow-[0_24px_60px_rgb(0_0_0/0.45)] lg:backdrop-blur-[28px]">
          <RegisterForm />
        </div>
      </div>

      <p className="absolute right-5 bottom-5 hidden text-xs font-medium text-base-content/70 lg:block">
        © 2026 Speek · Terms · Privacy
      </p>
    </div>
  );
}
