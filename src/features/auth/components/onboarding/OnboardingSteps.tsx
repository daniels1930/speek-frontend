import Image from "next/image";
import type { ReactNode } from "react";
import { Car, Compass, Motorbike, Plus, ShoppingBag, Wrench } from "lucide-react";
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
        {CHOICES.map((item) => {
          const isSelected = choice === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChoose(item.value)}
              className={`group flex cursor-pointer flex-col gap-3 rounded-box border bg-base-200/90 p-3 text-left shadow-[0_24px_60px_rgb(0_0_0/0.5)] backdrop-blur transition hover:-translate-y-1 lg:w-[300px] ${item.position} ${
                isSelected ? "border-primary shadow-[0_0_0_1px_var(--color-primary),0_24px_60px_rgb(0_0_0/0.5)]" : "border-white/10"
              }`}
            >
              <Image src={item.image} alt="" width={290} height={196} className="aspect-[3/2] w-full rounded-[12px] object-cover" />
              <span className="flex items-center justify-between px-1">
                <span className="flex items-center gap-2 text-lg font-semibold">
                  {item.icon}
                  {item.label}
                </span>
                <span
                  aria-hidden
                  className={`size-5 rounded-full border ${isSelected ? "border-primary bg-primary" : "border-white/40"}`}
                />
              </span>
              <span className="px-1 pb-1 text-sm text-base-content/70">{item.text}</span>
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

function Feature({ preview, title, text }: { preview: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-start gap-3 p-6 lg:p-8">
      {preview}
      <h2 className="mt-2 text-lg font-semibold">{title}</h2>
      <p className="text-sm text-base-content/60">{text}</p>
    </div>
  );
}

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-base-200 px-3 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase">
      {icon}
      {children}
    </span>
  );
}

export function ReadyStep({ choice }: { choice: RideChoice }) {
  const hasVehicle = choice !== "none";
  const vehicleLabel = choice === "motorbike" ? "Your motorbike" : "Your car";

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_760px]">
      <div className="flex flex-col gap-6">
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
      </div>

      {/* 2 x 2 grid split by thin lines */}
      <div className="grid sm:grid-cols-2 [&>*]:border-white/10 sm:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(odd)]:border-r">
        {hasVehicle ? (
          <Feature
            title="Your garage"
            text="Your first vehicle has a spot and is ready for photos."
            preview={
              <span className="flex items-center gap-3 rounded-box border border-white/12 bg-base-200 p-2 pr-5">
                <Image
                  src={choice === "motorbike" ? "/images/onboarding/motorbike.jpg" : "/images/onboarding/car.jpg"}
                  alt=""
                  width={120}
                  height={72}
                  className="h-14 w-24 rounded-[10px] object-cover"
                />
                <span className="flex flex-col">
                  <span className="text-xs font-semibold tracking-[0.1em] uppercase">{vehicleLabel}</span>
                  <span className="text-xs text-base-content/60">0 mods</span>
                </span>
              </span>
            }
          />
        ) : (
          <Feature
            title="Your garage, later"
            text="Add a car or motorbike whenever you want."
            preview={
              <span className="inline-flex items-center gap-3 rounded-box border border-dashed border-white/25 bg-base-200 px-4 py-4 text-[11px] font-semibold tracking-[0.1em] uppercase">
                <Plus aria-hidden size={16} />
                Add your first vehicle
              </span>
            }
          />
        )}
        <Feature
          title="Log every mod"
          text="Parts, dates and photos, step by step."
          preview={<Chip icon={<Wrench aria-hidden size={14} />}>Exhaust · Installed</Chip>}
        />
        <Feature
          title="Follow riders"
          text="See builds from people who ride like you."
          preview={
            <span className="flex items-center gap-2 rounded-full border border-white/15 bg-base-200 py-1.5 pr-3 pl-1.5">
              <span className="flex -space-x-2">
                {RIDERS.map((src) => (
                  <Image key={src} src={src} alt="" width={32} height={32} className="size-8 rounded-full border-2 border-base-200 object-cover" />
                ))}
              </span>
              <span className="text-xs font-semibold">+2.4K</span>
            </span>
          }
        />
        <Feature
          title="Find parts"
          text="Shop the parts other builds use."
          preview={<Chip icon={<ShoppingBag aria-hidden size={14} />}>Coilovers · from $890</Chip>}
        />
      </div>
    </div>
  );
}
