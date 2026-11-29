import type { Metadata } from "next";
import { Suspense } from "react";
import AuthCardShell from "@/features/auth/components/AuthCardShell";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password | Speek" };

// The email link is /reset-password?token=...
// The card is prerendered; only the part that reads the token waits inside <Suspense> (Cache Components)
export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCardShell>
      <Suspense fallback={<span className="loading loading-spinner mx-auto block" aria-label="Loading" />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthCardShell>
  );
}

async function ResetPasswordContent({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" && token ? token : null} />;
}
