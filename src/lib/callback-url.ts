/**
 * Restricts post-login redirects to internal app paths.
 * Blocks external URLs and protocol-relative URLs like "//evil.com".
 */
export function getSafeCallbackUrl(value: string | string[] | undefined): string {
  const rawValue = Array.isArray(value) ? value[0] : value;
  if (!rawValue) return "/";

  // Only allow internal paths like "/books" or "/books/123".
  if (!rawValue.startsWith("/") || rawValue.startsWith("//")) {
    return "/";
  }

  // Extra safety: make sure the value stays an internal path after URL parsing.
  try {
    const parsed = new URL(rawValue, "https://booknook.local");
    if (parsed.origin !== "https://booknook.local") {
      return "/";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
  } catch {
    return "/";
  }
}
