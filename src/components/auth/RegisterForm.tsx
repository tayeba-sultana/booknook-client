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
  FaImage,
  FaLock,
  FaUser,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { validatePassword } from "@/lib/password";

type FormValues = {
  name: string;
  email: string;
  photoUrl: string;
  password: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Full name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.photoUrl.trim()) {
    errors.photoUrl = "Photo URL is required.";
  } else if (!isValidUrl(values.photoUrl.trim())) {
    errors.photoUrl = "Please enter a valid photo URL starting with http:// or https://.";
  }

  const passwordError = validatePassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

type SignUpError = {
  code?: string | undefined;
  message?: string | undefined;
};

function getErrorMessage(error: SignUpError): string {
  const code = error.code ?? "";
  const lowerMessage = error.message?.toLowerCase() ?? "";

  if (
    code === "USER_ALREADY_EXISTS" ||
    code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
    lowerMessage.includes("already exists")
  ) {
    return "An account with this email already exists. Please log in or use a different email.";
  }

  if (code === "INVALID_EMAIL") {
    return "Please enter a valid email address.";
  }

  if (code === "INVALID_PASSWORD" || code === "PASSWORD_TOO_SHORT") {
    return error.message || "Password must be at least 6 characters with at least one uppercase and one lowercase letter.";
  }

  if (code === "INVALID_IMAGE_URL") {
    return "Please enter a valid photo URL starting with http:// or https://.";
  }

  if (code === "FAILED_TO_CREATE_USER") {
    return "We could not create your account right now. Please try again.";
  }

  return error.message || "Registration failed. Please check your details and try again.";
}

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormValues>({
    name: "",
    email: "",
    photoUrl: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string>("");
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

  async function handleGoogleSignUp() {
    if (isLoading || isGoogleLoading) return;

    setFormError("");
    setIsGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // For Google registration, send the user to Home after successful auth.
        callbackURL: "/",
        errorCallbackURL: "/register",
      });

      // BetterAuth usually redirects to Google. If it returns an error instead,
      // show it and let the user try again.
      if (error) {
        const message = error.message || "Google registration failed. Please try again.";
        setFormError(message);
        toast.error(message);
        setIsGoogleLoading(false);
      }
    } catch {
      const message = "Google registration failed. Please check your internet connection and try again.";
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
      const { error } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        image: formData.photoUrl.trim(),
      });

      if (error) {
        const message = getErrorMessage(error);
        setFormError(message);
        toast.error(message);

        if (message.toLowerCase().includes("email") && !message.toLowerCase().includes("photo")) {
          setErrors((prev) => ({ ...prev, email: message }));
        } else if (message.toLowerCase().includes("password")) {
          setErrors((prev) => ({ ...prev, password: message }));
        }
        return;
      }

      toast.success("Registration successful! Please log in with your new account.");
      router.push("/login");
    } catch {
      const message = "Registration failed. Please check your internet connection and try again.";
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
          Create Your Account
        </h1>
        <p className="mt-2 text-sm text-muted">
          Join BookNook and start your next reading chapter.
        </p>
      </div>

      {/* Server / general error banner */}
      {formError && (
        <div role="alert" className="alert alert-error alert-soft mb-4 text-sm">
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium text-base-content">
            Full Name
          </label>
          <div className={`input w-full flex items-center gap-2 ${errors.name ? "input-error" : ""}`}>
            <FaUser className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
            />
          </div>
          {errors.name && (
            <p id="register-name-error" className="mt-1 text-xs text-error">
              {errors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium text-base-content">
            Email
          </label>
          <div className={`input w-full flex items-center gap-2 ${errors.email ? "input-error" : ""}`}>
            <FaEnvelope className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "register-email-error" : undefined}
            />
          </div>
          {errors.email && (
            <p id="register-email-error" className="mt-1 text-xs text-error">
              {errors.email}
            </p>
          )}
        </div>

        {/* Photo URL */}
        <div>
          <label htmlFor="register-photo" className="mb-1.5 block text-sm font-medium text-base-content">
            Photo URL
          </label>
          <div className={`input w-full flex items-center gap-2 ${errors.photoUrl ? "input-error" : ""}`}>
            <FaImage className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="register-photo"
              type="url"
              placeholder="https://example.com/your-photo.jpg"
              value={formData.photoUrl}
              onChange={(e) => handleChange("photoUrl", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.photoUrl)}
              aria-describedby={errors.photoUrl ? "register-photo-error" : undefined}
            />
          </div>
          {errors.photoUrl ? (
            <p id="register-photo-error" className="mt-1 text-xs text-error">
              {errors.photoUrl}
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted">Link to your profile picture (http:// or https://).</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium text-base-content">
            Password
          </label>
          <div className={`input w-full flex items-center gap-2 ${errors.password ? "input-error" : ""}`}>
            <FaLock className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "register-password-error" : "register-password-hint"}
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
          {errors.password ? (
            <p id="register-password-error" className="mt-1 text-xs text-error">
              {errors.password}
            </p>
          ) : (
            <p id="register-password-hint" className="mt-1 text-xs text-muted">
              At least 6 characters, with at least one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        {/* Submit button */}
        <button type="submit" disabled={isLoading || isGoogleLoading} className="btn btn-primary mt-2 w-full">
          {isLoading ? (
            <>
              <span className="loading loading-spinner loading-sm" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="divider my-5 text-xs text-muted">OR</div>

      {/* Google sign-up button */}
      <button
        type="button"
        onClick={handleGoogleSignUp}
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
            Register with Google
          </>
        )}
      </button>
      <p className="mt-2 text-center text-xs text-muted">
        You&apos;ll be redirected to Google to continue safely.
      </p>

      {/* Login link */}
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
