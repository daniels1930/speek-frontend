import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export const STEP_LABELS = ["Welcome", "Your ride", "Ready"] as const;
export const TOTAL_STEPS = 4;

type OnboardingChromeProps = {
  /** 0 = intro, 1 = welcome, 2 = your ride, 3 = ready */
  step: number;
  onSkip: () => void;
  isSkipping?: boolean;
  /** Buttons at the bottom right */
  actions?: ReactNode;
  children: ReactNode;
};

// Frame shared by every onboarding step: background, top bar, progress and actions
export default function OnboardingChrome({ step, onSkip, isSkipping, actions, children }: OnboardingChromeProps) {
  return (
    <div className="fixed inset-0 overflow-x-hidden overflow-y-auto bg-base-100">
      <Background />

      <div className="relative flex min-h-full flex-col px-5 py-5 lg:px-14 lg:py-10">
        {/* Top bar: logo, step pill and skip */}
        <header className="flex items-center justify-between gap-4">
          <Image src="/images/speek-logo.svg" alt="Speek" width={241} height={34} className="h-4 w-auto lg:h-5" priority />

          <nav
            aria-label="Onboarding steps"
            className="hidden items-center gap-6 rounded-full border border-white/12 bg-white/5 px-5 py-2.5 backdrop-blur-md md:flex"
          >
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            {STEP_LABELS.map((label, index) => (
              <span
                key={label}
                aria-current={step === index + 1 ? "step" : undefined}
                className={`text-sm transition-colors ${step === index + 1 ? "text-base-content" : "text-base-content/50"}`}
              >
                {label}
              </span>
            ))}
          </nav>

          <button
            type="button"
            onClick={onSkip}
            disabled={isSkipping}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2.5 text-sm backdrop-blur-md hover:bg-white/10 disabled:cursor-wait"
          >
            {isSkipping && <span className="loading loading-spinner loading-xs" />}
            Skip intro
            <ArrowRight aria-hidden size={16} />
          </button>
        </header>

        <div className="flex flex-1 flex-col justify-center py-10">{children}</div>

        {/* Bottom bar: progress on the left, actions on the right */}
        <footer className="flex flex-wrap items-center justify-between gap-4">
          <Progress step={step} />
          <div className="flex items-center gap-6">{actions}</div>
        </footer>
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <div
      className="flex items-center gap-2"
      role="progressbar"
      aria-label="Onboarding progress"
      aria-valuemin={1}
      aria-valuemax={TOTAL_STEPS}
      aria-valuenow={step + 1}
    >
      {Array.from({ length: TOTAL_STEPS }, (_, index) => (
        <span
          key={index}
          className={`h-0.5 rounded-full transition-all duration-500 ${
            index <= step ? "bg-primary" : "bg-white/20"
          } ${index === step ? "w-14" : "w-8"}`}
        />
      ))}
      <span className="ml-2 text-xs text-base-content/60 tabular-nums">
        {String(step + 1).padStart(2, "0")} / {String(TOTAL_STEPS).padStart(2, "0")}
      </span>
    </div>
  );
}

// Red glow in the bottom-left corner and red swirl lines in the top-right corner
function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -bottom-1/3 -left-1/4 size-[80vmax] rounded-full bg-[radial-gradient(circle,rgb(120_0_16/0.45),transparent_60%)]" />
      <svg viewBox="0 0 400 400" className="onboarding-swirl absolute -top-40 -right-40 size-[520px] text-primary/50 lg:size-[620px]">
        {Array.from({ length: 14 }, (_, index) => (
          <ellipse
            key={index}
            cx={200}
            cy={200}
            rx={60 + index * 11}
            ry={56 + index * 10}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.6}
            transform={`rotate(${index * 4} 200 200)`}
          />
        ))}
      </svg>
    </div>
  );
}

/** Small white pill button (Let's go, Continue...) */
export function PrimaryAction({
  children,
  onClick,
  isLoading,
}: {
  children: ReactNode;
  onClick: () => void;
  isLoading?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-busy={isLoading}
      className="onb-glow flex h-14 cursor-pointer items-center gap-2 rounded-full bg-base-content px-7 text-[15px] font-semibold text-base-100 hover:bg-base-content/85 active:scale-[0.98] disabled:cursor-wait lg:h-16"
    >
      {isLoading && <span className="loading loading-spinner loading-sm" />}
      {children}
    </button>
  );
}

/** Text link with an arrow (Back, Add a vehicle...) */
export function SecondaryAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-2 text-sm font-medium text-base-content hover:underline"
    >
      {children}
      <ArrowRight aria-hidden size={14} />
    </button>
  );
}

/** Frosted glass pill with an arrow, used next to the white button on the last step */
export function GlassAction({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="onb-glow flex h-14 cursor-pointer items-center gap-2.5 rounded-full border border-white/18 bg-white/8 px-7 text-[15px] font-semibold text-base-content backdrop-blur-md transition hover:bg-white/14 active:scale-[0.98] lg:h-[60px]"
    >
      {children}
      <ArrowRight aria-hidden size={16} />
    </button>
  );
}
