import type { Metadata } from "next";
import AuthCardShell from "@/features/auth/components/AuthCardShell";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password | Speek" };

export default function ForgotPasswordPage() {
  return (
    <AuthCardShell>
      <ForgotPasswordForm />
    </AuthCardShell>
  );
}
