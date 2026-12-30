import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getSafeCallbackUrl } from "@/lib/callback-url";

/**
 * Verifies the current BetterAuth session on the server using the request headers.
 * Redirects guests and expired/invalid sessions to /login with a safe callbackUrl.
 * Returns the verified session so private pages can use the authenticated user.
 */
export async function requireAuth(callbackPath: string) {
  const requestHeaders = await headers();
  const auth = await getAuth();

  // disableCookieCache forces a real session lookup instead of trusting a cached cookie,
  // so expired or revoked sessions cannot access private pages.
  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableCookieCache: true },
  });

  if (!session?.user) {
    const callbackUrl = getSafeCallbackUrl(callbackPath);
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  return session;
}
