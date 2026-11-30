import Image from "next/image";
import type { ReactNode } from "react";
import { Car, Compass, Motorbike } from "lucide-react";
import { AlertIcon } from "@/components/icons";

export type RideChoice = "car" | "motorbike" | "none";

const RIDERS = ["/images/onboarding/rider-1.jpg", "/images/onboarding/rider-2.jpg", "/images/onboarding/rider-3.jpg"];

// Big uppercase display text used by every step (Chakra Petch)
const DISPLAY = "font-display font-bold uppercase leading-[0.9] tracking-[-0.01em]";
const DISPLAY_GHOST = "font-display font-bold italic leading-[0.9] text-base-content/40";

// ---------------------------------------------------------------- 01 · Intro

export function IntroStep() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative">
        {/* Speed lines behind the logo */}
        <div aria-hidden className="onboarding-lines absolute top-1/2 right-[55%] flex w-[60vw] -translate-y-1/2 flex-col gap-3">
          {["bg-primary/80", "bg-white/40", "bg-white/20", "bg-primary/60", "bg-white/30"].map((color, index) => (
            <span key={index} className={`h-px ${color}`} style={{ marginLeft: `${index * 6}%` }} />
          ))}
        </div>
        <Image
          src="/images/speek-logo.svg"
          alt="Speek"
          width={241}
          height={34}
          priority
          className="onboarding-logo relative h-12 w-auto drop-shadow-[0_0_24px_rgb(232_0_28/0.6)] lg:h-20"
        />
      </div>
      <p className="text-xs tracking-[0.3em] text-base-content/70 uppercase">Starting your engine…</p>
    </div>
  );
}

// ---------------------------------------------------------------- 02 · Welcome

function InlinePill({ children }: { children: ReactNode }) {
  return (
    <span className="onboarding-pill mx-2 inline-flex h-[0.72em] w-[1.25em] items-center justify-center overflow-hidden rounded-full border border-white/15 bg-base-200 p-[0.05em] align-middle shadow-[0_8px_24px_rgb(0_0_0/0.5)] lg:mx-4">
      {children}
    </span>
  );
}

export function WelcomeStep({ firstName }: { firstName: string }) {
  return (
    <div className="flex flex-col items-center gap-10 text-center">
      <h1 className={`${DISPLAY} text-[clamp(44px,8vw,128px)]`}>
        <span className="onboarding-word block">
          Show
          <InlinePill>
            <Image src="/images/onboarding/pill-car.jpg" alt="" width={150} height={80} className="size-full rounded-full object-cover" />
          </InlinePill>
          your
        </span>
        <span className="onboarding-word block [animation-delay:120ms]">
          Build
          <InlinePill>
            <Image src="/images/onboarding/pill-motorbike.jpg" alt="" width={150} height={80} className="size-full rounded-full object-cover" />
          </InlinePill>
          <span className={`${DISPLAY_GHOST} normal-case`}>follow</span>
        </span>
        <span className="onboarding-word block [animation-delay:240ms]">
          Your
          <InlinePill>
            <span className="flex -space-x-[0.1em]">
              {RIDERS.map((src) => (
                <Image key={src} src={src} alt="" width={52} height={52} className="size-[0.4em] rounded-full border border-base-100 object-cover" />
              ))}
            </span>
          </InlinePill>
          people
        </span>
      </h1>
      <p className="max-w-[520px] text-base text-base-content/70 lg:text-lg">
        Welcome to Speek, {firstName}. Two quick steps and your garage is ready.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- 03 · Your ride

const CHOICES: {
  value: RideChoice;
  label: string;
  text: string;
  image: string;
  icon: ReactNode;
  /** Desktop position and tilt, as in the Figma */
  position: string;
}[] = [
  {
    value: "car",
    label: "Car",
    text: "Add it to your garage and log every mod.",
    image: "/images/onboarding/car.jpg",
    icon: <Car aria-hidden size={16} />,
    position: "lg:absolute lg:left-[6%] lg:bottom-[2%] lg:-rotate-6",
  },
  {
    value: "motorbike",
    label: "Motorbike",
    text: "Track your setup, from exhaust to tyres.",
    image: "/images/onboarding/motorbike.jpg",
    icon: <Motorbike aria-hidden size={16} />,
    position: "lg:absolute lg:right-[2%] lg:top-[-8%] lg:rotate-3",
  },
  {
    value: "none",
    label: "Not yet",
    text: "Explore and follow people first.",
    image: "/images/onboarding/empty-garage.jpg",
    icon: <Compass aria-hidden size={16} />,
    position: "lg:absolute lg:right-[10%] lg:bottom-[-6%] lg:-rotate-3",
  },
];

type RideStepProps = {
  choice: RideChoice | null;
  onChoose: (choice: RideChoice) => void;
  error?: string;
};

export function RideStep({ choice, onChoose, error }: RideStepProps) {
  return (
    <div className="relative flex flex-col gap-8 lg:min-h-[640px] lg:justify-center">
      <div className="relative flex flex-col items-center text-center">
        <span className="mb-4 inline-flex items-center gap-2 self-center rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase lg:absolute lg:top-[-12%] lg:left-[14%] lg:-rotate-3">
          <span className="size-1.5 rounded-full bg-primary" />
          +1.2K builds this week
        </span>
        <h1 className={`${DISPLAY} text-[clamp(48px,9vw,150px)]`}>What do you</h1>
        <p className={`${DISPLAY_GHOST} text-[clamp(52px,10vw,170px)] lg:pl-[20%]`}>ride?</p>
        <p className="mt-6 text-sm text-base-content/70">We&apos;ll set up your garage around it. You can change it later.</p>
      </div>

      <div role="radiogroup" aria-label="What do you ride?" className="grid gap-4 sm:grid-cols-3 lg:contents">
        {CHOICES.map((item, index) => {
          const isSelected = choice === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChoose(item.value)}
              className={`group cursor-pointer text-left outline-none lg:w-[300px] ${item.position} ${isSelected ? "z-10" : ""}`}
            >
              {/* Each card floats on its own rhythm */}
              <span className="onb-card-float block" style={{ animationDelay: `${index * -1.3}s` }}>
                {/* Hover or selected: the card jumps up, grows, straightens and glows red */}
                <span
                  className={`flex flex-col gap-3 rounded-box border bg-base-200/90 p-3 backdrop-blur transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(.3,1.6,.5,1)] group-hover:-translate-y-7 group-hover:scale-[1.07] group-focus-visible:-translate-y-7 group-focus-visible:scale-[1.07] motion-reduce:transition-none ${
                    isSelected
                      ? "-translate-y-9 scale-[1.1] border-primary shadow-[0_0_0_1px_var(--color-primary),0_0_60px_rgb(232_0_28/0.45),0_40px_80px_rgb(0_0_0/0.6)]"
                      : "border-white/10 shadow-[0_24px_60px_rgb(0_0_0/0.5)] group-hover:border-white/30 group-hover:shadow-[0_0_40px_rgb(232_0_28/0.25),0_40px_80px_rgb(0_0_0/0.6)]"
                  }`}
                >
                  <span className="block overflow-hidden rounded-[12px]">
                    <Image
                      src={item.image}
                      alt=""
                      width={290}
                      height={196}
                      className={`aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-110 ${isSelected ? "scale-110" : ""}`}
                    />
                  </span>
                  <span className="flex items-center justify-between px-1">
                    <span className="flex items-center gap-2 text-lg font-semibold">
                      {item.icon}
                      {item.label}
                    </span>
                    <span
                      aria-hidden
                      className={`flex size-5 items-center justify-center rounded-full border transition-transform duration-300 ${
                        isSelected ? "scale-125 border-primary bg-primary" : "border-white/40"
                      }`}
                    >
                      {isSelected && <span className="size-2 rounded-full bg-white" />}
                    </span>
                  </span>
                  <span className="px-1 pb-1 text-sm text-base-content/70">{item.text}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="flex items-center justify-center gap-1.5 text-sm text-error lg:absolute lg:bottom-[-12%] lg:left-1/2 lg:-translate-x-1/2">
          <AlertIcon size={14} />
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 04 · Ready

const READY_FEATURES = {
  vehicle: [
    { title: "Your garage", text: "Your first vehicle is parked and ready for photos." },
    { title: "Log every mod", text: "Parts, dates and photos, step by step." },
    { title: "Follow riders", text: "See builds from people who ride like you." },
    { title: "Find parts", text: "Shop the parts other builds use." },
  ],
  none: [
    { title: "Your garage, later", text: "Add a car or motorbike whenever you want." },
    { title: "Log every mod", text: "Parts, dates and photos, step by step." },
    { title: "Follow riders", text: "See builds from people who ride like you." },
    { title: "Find parts", text: "Shop the parts other builds use." },
  ],
};

// Glass shapes and a red arc that float behind the buttons (same idea as "Ready to show yours" on the landing)
function FloatingGlass() {
  const glass = "absolute border border-white/15 bg-linear-to-br from-white/20 via-white/[0.03] to-white/10 shadow-[0_20px_40px_rgb(0_0_0/0.5)] backdrop-blur-[4px]";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <span className="onb-drift absolute top-[58%] left-1/2 h-[440px] w-[min(980px,120%)] -translate-x-1/2 rounded-[50%] border-2 border-white/10 bg-[radial-gradient(closest-side,rgb(232_0_28/0.32),transparent)]" />
      <span className={`onb-float absolute top-[62%] left-[58%] h-[150px] w-[min(380px,60vw)] rounded-full ${glass}`} />
      <span className={`onb-float-slow absolute top-[2%] left-[6%] hidden size-[120px] rounded-[36px] lg:block ${glass}`} />
      <span className={`onb-float absolute top-[52%] right-[2%] hidden size-20 rounded-[26px] [animation-delay:-2s] lg:block ${glass}`} />
    </div>
  );
}

export function ReadyStep({ choice, actions }: { choice: RideChoice; actions: ReactNode }) {
  const hasVehicle = choice !== "none";
  const features = READY_FEATURES[hasVehicle ? "vehicle" : "none"];

  return (
    <div className="grid items-center gap-14 lg:grid-cols-[1fr_400px] lg:gap-10">
      {/* Big faint SPEEK standing on the left edge */}
      <p
        aria-hidden
        className="pointer-events-none fixed bottom-24 left-6 hidden origin-bottom-left -rotate-90 translate-x-[0.9em] font-display text-[190px] leading-none font-semibold tracking-[0.2em] text-base-content/[0.06] lg:block"
      >
        SPEEK
      </p>

      {/* Centre: title, text and the glass panel with the buttons */}
      <div className="relative isolate flex flex-col items-center gap-6 py-10 text-center">
        <FloatingGlass />
        {hasVehicle ? (
          <h1 className={`${DISPLAY} text-[clamp(48px,6vw,88px)]`}>
            Your garage
            <span className={`${DISPLAY_GHOST} block normal-case`}>is ready.</span>
          </h1>
        ) : (
          <h1 className={`${DISPLAY} text-[clamp(48px,6vw,88px)]`}>
            You&apos;re in.
            <span className={`${DISPLAY_GHOST} block normal-case`}>explore first.</span>
          </h1>
        )}
        <p className="max-w-[460px] text-base text-base-content/70 lg:text-lg">
          {hasVehicle
            ? "Add photos, specs and every mod. Your profile is live."
            : "Look around, follow people and join groups. Add a vehicle any time."}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 rounded-[36px] border border-white/14 bg-[linear-gradient(rgb(255_255_255/0.06),rgb(255_255_255/0.06)),rgb(15_15_20/0.28)] p-3 backdrop-blur-[24px] sm:rounded-full">
          {actions}
        </div>
      </div>

      {/* Right: numbered list split by thin lines */}
      <ol className="flex flex-col">
        {features.map((feature, index) => (
          <li key={feature.title} className={`flex flex-col gap-2 py-7 ${index > 0 ? "border-t border-white/10" : ""}`}>
            <span className={`font-display text-sm font-medium tracking-[0.1em] ${index === 0 ? "text-primary" : "text-base-content/60"}`}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 className="text-xl font-semibold">{feature.title}</h2>
            <p className="text-sm text-base-content/60">{feature.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
