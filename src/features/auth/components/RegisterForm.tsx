"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/features/auth/services/auth.service";
import { session } from "@/shared/lib/session";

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
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

      session.setToken(response.access_token);
      router.push("/feed");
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
    <main className="grid min-h-[calc(100vh-2rem)] w-full grid-cols-1 overflow-hidden rounded-box bg-base-100 text-base-content lg:grid-cols-[minmax(0,1fr)_480px]">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-neutral via-base-200 to-base-100 p-10 lg:flex">
        <p className="font-display text-2xl font-bold italic tracking-widest">
          SPEEK
        </p>
        <div>
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-primary">
            Sign up
          </p>
          <h1 className="font-display text-7xl font-bold leading-none xl:text-8xl">
            JOIN
            <br />
            SPEEK.
          </h1>
          <p className="mt-6 max-w-lg text-base-content/70">
            Create your profile, add your car or motorbike and follow people
            who ride like you.
          </p>
        </div>
        <p className="text-xs text-base-content/60">
          © 2026 Speek · Terms · Privacy
        </p>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-md space-y-4"
        >
          <div>
            <h2 className="font-display text-3xl font-semibold">
              Create your account
            </h2>
            <p className="mt-2 text-sm text-base-content/70">
              It takes a minute. You can add a photo now or later.
            </p>
          </div>

          {formError && (
            <p role="alert" className="alert alert-error text-sm">
              {formError}
            </p>
          )}

          <label className="form-control w-full">
            <span className="label-text mb-2">Full name</span>
            <input
              className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`}
              type="text"
              autoComplete="name"
              maxLength={80}
              value={values.name}
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => updateField("name", event.target.value)}
            />
            {errors.name && (
              <span className="mt-1 text-sm text-error">{errors.name}</span>
            )}
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-2">Username</span>
            <input
              className={`input input-bordered w-full ${errors.username ? "input-error" : ""}`}
              type="text"
              autoComplete="username"
              maxLength={30}
              value={values.username}
              aria-invalid={Boolean(errors.username)}
              onChange={(event) => updateField("username", event.target.value)}
            />
            {errors.username && (
              <span className="mt-1 text-sm text-error">
                {errors.username}
              </span>
            )}
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-2">Email</span>
            <input
              className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`}
              type="email"
              autoComplete="email"
              value={values.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => updateField("email", event.target.value)}
            />
            {errors.email && (
              <span className="mt-1 text-sm text-error">{errors.email}</span>
            )}
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-2">Password</span>
            <span className="join w-full">
              <input
                className={`input input-bordered join-item w-full ${errors.password ? "input-error" : ""}`}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                value={values.password}
                aria-invalid={Boolean(errors.password)}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
              />
              <button
                type="button"
                className="btn btn-outline join-item"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
            <span className="mt-1 text-xs text-base-content/60">
              Use 8 to 72 characters.
            </span>
            {errors.password && (
              <span className="mt-1 text-sm text-error">
                {errors.password}
              </span>
            )}
          </label>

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
            {termsError && (
              <p className="mt-1 text-sm text-error">{termsError}</p>
            )}
          </div>

          <button
            className="btn btn-primary w-full"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <span className="loading loading-spinner loading-sm" />
            )}
            Create account
          </button>

          <p className="text-center text-sm text-base-content/70">
            Already have an account?{" "}
            <a className="link" href="/login">
              Log in
            </a>
          </p>
        </form>
      </section>
    </main>
  );
}