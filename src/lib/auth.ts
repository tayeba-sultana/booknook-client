import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { client, db } from "@/lib/mongodb";
import { validatePassword } from "@/lib/password";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
    // Require the user to log in separately after registering
    autoSignIn: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      // Enforce password rules on the server
      const rawPassword: unknown = ctx.body?.password;
      const password = typeof rawPassword === "string" ? rawPassword : "";
      const passwordError = validatePassword(password);
      if (passwordError) {
        throw new APIError("BAD_REQUEST", {
          code: "INVALID_PASSWORD",
          message: passwordError,
        });
      }

      // Validate photo URL format if provided
      const rawImage: unknown = ctx.body?.image;
      if (rawImage !== undefined && rawImage !== null && rawImage !== "") {
        if (typeof rawImage !== "string" || !isValidHttpUrl(rawImage)) {
          throw new APIError("BAD_REQUEST", {
            code: "INVALID_IMAGE_URL",
            message: "Please provide a valid photo URL starting with http:// or https://.",
          });
        }
      }

      // With autoSignIn disabled, BetterAuth otherwise returns a generic response
      // for existing emails. Return a clear error for duplicate emails instead.
      const rawEmail: unknown = ctx.body?.email;
      const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
      if (email) {
        const existingUser = await ctx.context.internalAdapter.findUserByEmail(email);
        if (existingUser?.user) {
          throw new APIError("UNPROCESSABLE_ENTITY", {
            code: "USER_ALREADY_EXISTS",
            message: "An account with this email already exists. Please log in or use a different email.",
          });
        }
      }
    }),
  },
  // Allows server-side auth calls to set session cookies in Next.js
  plugins: [nextCookies()],
});

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
