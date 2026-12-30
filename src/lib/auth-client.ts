import { createAuthClient } from "better-auth/react";

// Uses the current site's origin + /api/auth in the browser,
// so no secret environment variables are exposed to the client.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
