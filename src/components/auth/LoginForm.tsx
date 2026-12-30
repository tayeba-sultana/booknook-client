"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import {
  FaBookOpen,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";

type LoginFormProps = {
  callbackUrl: string;
};

type FormValues = {
  email: string;
  password: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

type SignInError = {
  code?: string | undefined;
  message?: string | undefined;
  status?: number;
};

function getErrorMessage(error: SignInError): string {
  const code = error.code ?? "";
  const lowerMessage = error.message?.toLowerCase() ?? "";

  if (
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    code === "INVALID_PASSWORD" ||
    code === "USER_NOT_FOUND" ||
    lowerMessage.includes("invalid email or password") ||
    lowerMessage.includes("invalid password") ||
    lowerMessage.includes("user not found")
  ) {
    return "Invalid email or password. Please try again.";
  }

  if (code === "INVALID_EMAIL") {
    return "Please enter a valid email address.";
  }

  if (error.status === 429) {
    return "Too many login attempts. Please wait a moment and try again.";
  }

  return error.message || "Login failed. Please check your details and try again.";
}

export default function LoginForm({ callbackUrl }: LoginFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<FormValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  function handleChange(field: keyof FormValues, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError("");
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleGoogleSignIn() {
    if (isLoading || isGoogleLoading) return;

    setFormError("");
    setIsGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
        errorCallbackURL: "/login",
      });

      // BetterAuth usually redirects to Google. If it returns an error instead,
      // show it and let the user try again.
      if (error) {
        const message = error.message || "Google login failed. Please try again.";
        setFormError(message);
        toast.error(message);
        setIsGoogleLoading(false);
      }
    } catch {
      const message = "Google login failed. Please check your internet connection and try again.";
      setFormError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || isGoogleLoading) return;

    setFormError("");
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    const firstError = Object.values(validationErrors)[0];
    if (firstError) {
      toast.error(firstError);
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        // We handle navigation ourselves so we can use a safe callback URL.
        callbackURL: callbackUrl,
      });

      if (error) {
        const message = getErrorMessage(error);
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Login successful! Welcome back to BookNook.");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      const message = "Login failed. Please check your internet connection and try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {/* Heading */}
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FaBookOpen className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
          Welcome Back
        </h1>
        <p className="mt-2 text-sm text-muted">
          Log in to continue your BookNook journey.
        </p>
      </div>

      {/* Server / general error banner */}
      {formError && (
        <div role="alert" className="alert alert-error alert-soft mb-4 text-sm">
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-base-content">
            Email
          </label>
          <div className={`input flex w-full items-center gap-2 ${errors.email ? "input-error" : ""}`}>
            <FaEnvelope className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
            />
          </div>
          {errors.email && (
            <p id="login-email-error" className="mt-1 text-xs text-error">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-base-content">
            Password
          </label>
          <div className={`input flex w-full items-center gap-2 ${errors.password ? "input-error" : ""}`}>
            <FaLock className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isLoading || isGoogleLoading}
              className="ml-1 shrink-0 text-base-content/60 transition hover:text-primary focus:text-primary focus:outline-none"
            >
              {showPassword ? (
                <FaEyeSlash className="h-4 w-4" aria-hidden="true" />
              ) : (
                <FaEye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p id="login-password-error" className="mt-1 text-xs text-error">
              {errors.password}
            </p>
          )}
          <div className="mt-2 text-right">
            <span className="text-sm text-muted" aria-disabled="true" title="Password reset is not available yet">
              Forgot password? (coming soon)
            </span>
          </div>
        </div>

        {/* Submit button */}
        <button type="submit" disabled={isLoading || isGoogleLoading} className="btn btn-primary mt-2 w-full">
          {isLoading ? (
            <>
              <span className="loading loading-spinner loading-sm" aria-hidden="true" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="divider my-5 text-xs text-muted">OR</div>

      {/* Google sign-in button */}
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading || isGoogleLoading}
        className="btn btn-outline w-full border-base-300 text-base-content"
      >
        {isGoogleLoading ? (
          <>
            <span className="loading loading-spinner loading-sm" aria-hidden="true" />
            Connecting to Google...
          </>
        ) : (
          <>
            <FcGoogle className="h-5 w-5" aria-hidden="true" />
            Continue with Google
          </>
        )}
      </button>
      <p className="mt-2 text-center text-xs text-muted">
        You&apos;ll be redirected to Google to sign in safely.
      </p>

      {/* Register link */}
      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
