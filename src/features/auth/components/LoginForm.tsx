"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, InputPassword, InputText } from "@/components";
import { selectLogin, useSessionStore } from "@/shared/store/session.store";
import { authService } from "../services/auth.service";

type FieldErrors = { login?: string; password?: string };

export default function LoginForm() {
  const router = useRouter();
  const loginSession = useSessionStore(selectLogin);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    // Check empty fields before calling the backend
    const errors: FieldErrors = {};
    if (!login.trim()) errors.login = "Enter your username or email.";
    if (!password) errors.password = "Enter your password.";
    setFieldErrors(errors);
    setFormError(null);
    if (errors.login || errors.password) return;

    setIsLoading(true);
    try {
      const response = await authService.login({ login: login.trim(), password });
      loginSession(response);
      // Users who never finished the onboarding go there first; replace: going back should not return to login
      const needsOnboarding = response.user.onboarding?.completed === false;
      router.replace(needsOnboarding ? "/onboarding" : "/home");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Mobile already shows the page title, so this heading is desktop only */}
      <div className="hidden flex-col gap-1 lg:flex">
        <h2 className="text-2xl font-semibold uppercase">Log in</h2>
        <p className="text-sm text-base-content/70">Use your username or email and your password.</p>
      </div>

      <InputText
        label="Username or email"
        name="login"
        autoComplete="username"
        placeholder="juanp or juan@speek.app"
        value={login}
        onChange={(event) => setLogin(event.target.value)}
        error={fieldErrors.login}
      />

      {/* Backend errors (like wrong credentials) show under the password, as in Figma */}
      <InputPassword
        name="password"
        placeholder="Your password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password ?? formError ?? undefined}
      />

      <Link href="/forgot-password" className="-mt-2 self-end text-sm font-medium text-base-content/70 hover:text-base-content hover:underline">
        Forgot your password?
      </Link>

      <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
        Log in
      </Button>

      <p className="text-center text-sm text-base-content/70">
        New to Speek?{" "}
        <Link href="/register" className="font-medium text-base-content hover:underline">
          Create account
        </Link>
      </p>
    </form>
  );
}
