import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins/jwt";
import { authDatabase, getMongoClient } from "@/lib/mongodb";
import { validatePassword } from "@/lib/password";

type Client = Awaited<ReturnType<typeof getMongoClient>>;
const instances = new WeakMap<Client, ReturnType<typeof createAuth>>();

// An adapter captures its Db and transaction client for its entire lifetime.
// A replacement pool must therefore get a new Better Auth instance as well.
export async function getAuth() {
  const client = await getMongoClient();
  let instance = instances.get(client);
  if (!instance) {
    instance = createAuth(client);
    instances.set(client, instance);
    void instance.$context.catch(() => instances.delete(client));
  }
  await instance.$context;
  return instance;
}

function createAuth(client: Client) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(authDatabase(client), { client }),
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
    plugins: [
      // Short-lived, asymmetric JWTs for the separate Express API.
      // Keys are auto-generated and stored in the `jwks` collection; private keys
      // stay encrypted with BETTER_AUTH_SECRET and only public keys are exposed.
      jwt({
        jwks: {
          keyPairConfig: { alg: "EdDSA", crv: "Ed25519" },
        },
        jwt: {
          issuer: process.env.BETTER_AUTH_URL,
          audience: "booknook-api",
          expirationTime: "15m",
          // Only stable identity claims; no password, session token or secrets.
          definePayload: ({ user }) => ({
            id: user.id,
            name: user.name,
            email: user.email,
          }),
          getSubject: ({ user }) => user.id,
        },
      }),
      // Must remain last so server-side auth calls set session cookies in Next.js
      nextCookies(),
    ],
  });
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
