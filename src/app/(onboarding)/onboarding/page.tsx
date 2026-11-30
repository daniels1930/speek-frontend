import type { Metadata } from "next";
import OnboardingFlow from "@/features/auth/components/onboarding/OnboardingFlow";

export const metadata: Metadata = { title: "Welcome | Speek" };

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
