"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { selectUpdateUser, selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { authService } from "../../services/auth.service";
import OnboardingChrome, { GlassAction, PrimaryAction, SecondaryAction } from "./OnboardingChrome";
import { IntroStep, ReadyStep, RideStep, WelcomeStep, type RideChoice } from "./OnboardingSteps";

const INTRO_DURATION_MS = 2400;

// Steps: 0 intro (auto), 1 welcome, 2 what do you ride (saved in the backend), 3 ready
export default function OnboardingFlow() {
  const router = useRouter();
  const user = useSessionStore(selectUser);
  const updateUser = useSessionStore(selectUpdateUser);
  const showToast = useToastStore((state) => state.show);

  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<RideChoice | null>(null);
  const [choiceError, setChoiceError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // The intro plays once and moves on by itself
  useEffect(() => {
    if (step !== 0) return;
    const timer = setTimeout(() => setStep(1), INTRO_DURATION_MS);
    return () => clearTimeout(timer);
  }, [step]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "rider";

  // Saves the answer (PATCH /users/me/onboarding) and updates the session so login stops sending here
  async function saveChoice(answer: RideChoice): Promise<boolean> {
    setIsSaving(true);
    try {
      const result = await authService.completeOnboarding(answer !== "none");
      updateUser({
        onboarding: { completed: true, has_vehicle: result.has_vehicle, next_step: result.next_step },
      });
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save your answer. Please try again.", "error");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleContinue() {
    if (!choice) {
      setChoiceError("Choose an option to continue.");
      return;
    }
    if (await saveChoice(choice)) setStep(3);
  }

  async function handleSkip() {
    // Before the question, skipping jumps straight to it
    if (step < 2) {
      setStep(2);
      return;
    }
    // On the question, skipping counts as "Not yet"
    if (step === 2) {
      if (await saveChoice("none")) router.replace("/home");
      return;
    }
    router.replace(choice === "none" ? "/home" : "/garage");
  }

  let actions = null;
  if (step === 1) {
    actions = <PrimaryAction onClick={() => setStep(2)}>Let&apos;s go</PrimaryAction>;
  } else if (step === 2) {
    actions = (
      <>
        <SecondaryAction onClick={() => setStep(1)}>Back</SecondaryAction>
        <PrimaryAction onClick={handleContinue} isLoading={isSaving}>
          Continue
        </PrimaryAction>
      </>
    );
  }

  // Last step: the buttons live in the glass panel in the middle of the screen, not in the bottom bar
  const readyActions =
    choice === "none" ? (
      <>
        <GlassAction onClick={() => router.push("/garage/new")}>Add a vehicle</GlassAction>
        <PrimaryAction onClick={() => router.replace("/feed")}>Explore the community</PrimaryAction>
      </>
    ) : (
      <>
        <GlassAction onClick={() => router.push("/garage/new")}>Add your vehicle</GlassAction>
        <PrimaryAction onClick={() => router.replace("/garage")}>Go to my garage</PrimaryAction>
      </>
    );

  return (
    <>
      <OnboardingAnimations />
      <OnboardingChrome step={step} onSkip={handleSkip} isSkipping={isSaving && step === 2} actions={actions}>
        {/* key: each step remounts so its entrance animation plays again */}
        <div key={step} className="onboarding-step">
          {step === 0 && <IntroStep />}
          {step === 1 && <WelcomeStep firstName={firstName} />}
          {step === 2 && (
            <RideStep
              choice={choice}
              error={choiceError}
              onChoose={(value) => {
                setChoice(value);
                setChoiceError("");
              }}
            />
          )}
          {step === 3 && choice && <ReadyStep choice={choice} actions={readyActions} />}
        </div>
      </OnboardingChrome>
    </>
  );
}

// Entrance animations named in the Figma ("words slide in, pills pop", "animate in code").
// They only run when the user has not asked for reduced motion.
function OnboardingAnimations() {
  return (
    <style href="speek-onboarding" precedence="default">{`
      @media (prefers-reduced-motion: no-preference) {
        .onboarding-step { animation: onb-fade 500ms ease-out both; }
        .onboarding-word { animation: onb-slide 700ms cubic-bezier(.2,.8,.2,1) both; }
        .onboarding-pill { animation: onb-pop 600ms 450ms cubic-bezier(.3,1.6,.5,1) both; }
        .onboarding-logo { animation: onb-drive 900ms cubic-bezier(.2,.8,.2,1) both; }
        .onboarding-lines { animation: onb-lines 900ms ease-out both; }
        .onboarding-swirl { animation: onb-spin 40s linear infinite; }
        .onb-glow::after { animation: onb-glow-spin 2.8s linear infinite; }
        .onb-drift { animation: onb-drift 9s ease-in-out infinite alternate; }
        .onb-float { animation: onb-float 6s ease-in-out infinite alternate; }
        .onb-float-slow { animation: onb-float 8s ease-in-out -3s infinite alternate-reverse; }
        .onb-card-float { animation: onb-card-float 3.6s ease-in-out infinite alternate; }
      }
      /* "Let me glow": a light that travels around the button border on hover */
      @property --onb-glow-angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
      .onb-glow { position: relative; isolation: isolate; }
      .onb-glow::after {
        content: ""; position: absolute; inset: 0; padding: 1.5px; border-radius: inherit; pointer-events: none;
        background: conic-gradient(from var(--onb-glow-angle), transparent 0 62%, rgb(255 255 255 / 0.9) 74%, #e8001c 84%, transparent 94%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
        opacity: 0; transition: opacity 0.35s ease;
      }
      .onb-glow:hover::after, .onb-glow:focus-visible::after { opacity: 1; }
      @keyframes onb-glow-spin { to { --onb-glow-angle: 360deg; } }
      @keyframes onb-drift { 0% { transform: translate(-4%, 0) scale(1) } 50% { transform: translate(4%, -5%) scale(1.08) } 100% { transform: translate(0, 4%) scale(0.96) } }
      @keyframes onb-card-float { from { transform: translate3d(0, 0, 0) } to { transform: translate3d(0, -16px, 0) } }
      @keyframes onb-float { from { transform: translate3d(0, 0, 0) rotate(-4deg) } to { transform: translate3d(22px, -20px, 0) rotate(3deg) } }
      @keyframes onb-fade { from { opacity: 0 } to { opacity: 1 } }
      @keyframes onb-slide { from { opacity: 0; transform: translateX(-60px) } to { opacity: 1; transform: none } }
      @keyframes onb-pop { from { opacity: 0; transform: scale(.4) } to { opacity: 1; transform: none } }
      @keyframes onb-drive { from { opacity: 0; transform: translateX(-30vw) skewX(-12deg) } to { opacity: 1; transform: none } }
      @keyframes onb-lines { from { opacity: 0; transform: translate(20%, -50%) } to { opacity: 1; transform: translate(0, -50%) } }
      @keyframes onb-spin { to { transform: rotate(360deg) } }
    `}</style>
  );
}
