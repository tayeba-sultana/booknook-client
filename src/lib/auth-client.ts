import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Uses the current site's origin + /api/auth in the browser,
// so no secret environment variables are exposed to the client.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Retrieves a short-lived JWT for the current authenticated BetterAuth session.
 * Returns null when there is no valid session (the /token endpoint requires one).
 * The token is kept only in memory for the caller's request and is never stored
 * in localStorage/sessionStorage or logged.
 */
export async function getSessionJwt(): Promise<string | null> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    return null;
  }

  return data.token;
}
