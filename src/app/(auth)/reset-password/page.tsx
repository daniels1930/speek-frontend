import type { Metadata } from "next";
import AuthCardShell from "@/features/auth/components/AuthCardShell";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password | Speek" };

// The email link is /reset-password?token=...; the page reads it on the server and passes it to the form
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;

  return (
    <AuthCardShell>
      <ResetPasswordForm token={typeof token === "string" && token ? token : null} />
    </AuthCardShell>
  );
}
