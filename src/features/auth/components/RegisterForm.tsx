"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, InputPassword, InputText } from "@/components";
import { authService } from "@/features/auth/services/auth.service";
import { selectLogin, useSessionStore } from "@/shared/store/session.store";

type RegisterValues = {
  name: string;
  username: string;
  email: string;
  password: string;
};

type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

const initialValues: RegisterValues = {
  name: "",
  username: "",
  email: "",
  password: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_.]+$/;

export default function RegisterForm() {
  const router = useRouter();
  const loginSession = useSessionStore(selectLogin);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  function validate(): RegisterErrors {
    const nextErrors: RegisterErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Name is required.";
    } else if (values.name.trim().length > 80) {
      nextErrors.name = "Name cannot exceed 80 characters.";
    }

    if (values.username.length < 3 || values.username.length > 30) {
      nextErrors.username = "Username must be 3 to 30 characters.";
    } else if (!usernamePattern.test(values.username)) {
      nextErrors.username =
        "Use only letters, numbers, periods, and underscores.";
    }

    if (!emailPattern.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (values.password.length < 8 || values.password.length > 72) {
      nextErrors.password = "Password must be 8 to 72 characters.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    if (!termsAccepted) {
      setTermsError("You must accept the terms and privacy policy.");
      return;
    }

    setTermsError("");
    setIsSubmitting(true);

    try {
      const response = await authService.register({
        ...values,
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
      });

      loginSession(response);
      // A new account always starts with the onboarding (Figma 06)
      router.replace("/onboarding");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Could not create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Mobile already shows the page title, so this heading is desktop only */}
      <div className="hidden flex-col gap-1 lg:flex">
        <h2 className="text-2xl font-semibold uppercase">Create your account</h2>
        <p className="text-sm text-base-content/70">It takes a minute. You can add a photo now or later.</p>
      </div>

      {formError && (
        <p role="alert" className="alert alert-error text-sm">
          {formError}
        </p>
      )}

      <InputText
        label="Full name"
        name="name"
        autoComplete="name"
        placeholder="Juan Pérez"
        maxLength={80}
        value={values.name}
        onChange={(event) => updateField("name", event.target.value)}
        error={errors.name}
      />

      <InputText
        label="Username"
        name="username"
        autoComplete="username"
        placeholder="juanp"
        maxLength={30}
        value={values.username}
        onChange={(event) => updateField("username", event.target.value)}
        error={errors.username}
      />

      <InputText
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="juan@speek.app"
        value={values.email}
        onChange={(event) => updateField("email", event.target.value)}
        error={errors.email}
      />

      <div className="flex flex-col gap-2">
        <InputPassword
          name="password"
          autoComplete="new-password"
          placeholder="Create a password"
          maxLength={72}
          value={values.password}
          onChange={(event) => updateField("password", event.target.value)}
          error={errors.password}
        />
        {/* The hint hides while the error explains the same rule */}
        {!errors.password && <p className="text-xs text-base-content/60">Use 8 to 72 characters.</p>}
      </div>

      <div>
        <label className="flex items-start gap-2 text-sm">
          <input
            className="checkbox checkbox-sm mt-0.5"
            type="checkbox"
            checked={termsAccepted}
            aria-invalid={Boolean(termsError)}
            onChange={(event) => {
              setTermsAccepted(event.target.checked);
              setTermsError("");
            }}
          />
          <span>I accept the terms and privacy policy.</span>
        </label>
        {termsError && <p className="mt-1 text-sm text-error">{termsError}</p>}
      </div>

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Create account
      </Button>

      <p className="text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link className="font-medium text-base-content hover:underline" href="/login">
          Log in
        </Link>
      </p>
    </form>
  );
}
