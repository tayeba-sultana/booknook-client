import { getSessionJwt } from "@/lib/auth-client";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_SERVER_ERROR"
  | "SERVICE_UNAVAILABLE"
  | "NETWORK_ERROR"
  | "INVALID_RESPONSE"
  | "MISSING_SESSION"
  | "UNSAFE_URL"
  | "CONFIG_ERROR"
  | "UNKNOWN_ERROR";

export type ApiErrorDetails = unknown;

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: ApiErrorDetails;

  constructor(options: {
    message: string;
    status: number;
    code: ApiErrorCode;
    details?: ApiErrorDetails;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  /** Set to false to read nonempty responses as text. */
  expectJson?: boolean;
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new ApiError({
      message: "API base URL is not configured.",
      status: 0,
      code: "CONFIG_ERROR",
    });
  }
  return baseUrl;
}

/**
 * Accepts only relative API paths (e.g. "/books") and ensures the final URL
 * stays within the configured backend base URL. This prevents sending requests
 * (and auth tokens) to external or untrusted URLs.
 */
function buildApiUrl(path: string): string {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) {
    throw new ApiError({
      message: "Only relative API paths starting with '/' are allowed.",
      status: 0,
      code: "UNSAFE_URL",
    });
  }

  // Reject backslashes and control characters that could be normalized oddly.
  if (path.includes("\\") || /[\u0000-\u001F\u007F]/.test(path)) {
    throw new ApiError({
      message: "The API path contains invalid characters.",
      status: 0,
      code: "UNSAFE_URL",
    });
  }

  const baseUrl = getApiBaseUrl();
  let base: URL;
  try {
    base = new URL(baseUrl);
    if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
      throw new Error();
    }
  } catch {
    throw new ApiError({
      message: "API base URL is invalid.",
      status: 0,
      code: "CONFIG_ERROR",
    });
  }

  const prefix = base.pathname.replace(/\/+$/, "");
  const resolved = new URL(base.origin + prefix + path);
  if (resolved.origin !== base.origin || !resolved.pathname.startsWith(prefix + "/")) {
    throw new ApiError({
      message: "Requests must stay within the configured backend origin.",
      status: 0,
      code: "UNSAFE_URL",
    });
  }

  return resolved.toString();
}

function statusToCode(status: number): ApiErrorCode {
  switch (status) {
    case 400:
      return "BAD_REQUEST";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    case 500:
      return "INTERNAL_SERVER_ERROR";
    case 503:
      return "SERVICE_UNAVAILABLE";
    default:
      return "UNKNOWN_ERROR";
  }
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "The request was invalid. Please check your input and try again.";
    case 401:
      return "Your session is invalid or has expired. Please log in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "The request could not be completed because of a conflict.";
    case 500:
      return "The server encountered an error. Please try again later.";
    case 503:
      return "The service is temporarily unavailable. Please try again later.";
    default:
      return "An unexpected request error occurred.";
  }
}

function isJsonContentType(contentType: string | null): boolean {
  if (!contentType) return false;
  const value = contentType.toLowerCase();
  return value.includes("application/json") || value.includes("+json");
}

async function parseResponseBody(response: Response, expectJson: boolean): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const contentType = response.headers.get("content-type");
  const text = await response.text();
  if (!text.trim()) {
    return undefined;
  }

  if (expectJson === false) {
    // Caller explicitly opted out of JSON parsing; return raw text.
    return text;
  }

  if (isJsonContentType(contentType)) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new ApiError({
        message: "The server returned an invalid JSON response.",
        status: response.status,
        code: "INVALID_RESPONSE",
      });
    }
  }

  // Some APIs return JSON without the expected content-type; try safely.
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed) as unknown;
    } catch {
      // Fall through to returning text.
    }
  }

  return text;
}

async function request<T>(path: string, options: ApiRequestOptions = {}, authenticated = false): Promise<T> {
  const url = buildApiUrl(path);
  if (options.signal?.aborted) {
    throw new ApiError({ message: "The request was cancelled.", status: 0, code: "NETWORK_ERROR" });
  }
  const method = options.method ?? "GET";
  let headers: Headers;
  let requestBody: BodyInit | undefined;
  try {
    headers = new Headers(options.headers);
    headers.delete("Authorization");
    const body = options.body;
    if (body !== undefined && method === "GET") throw new Error();
    if (
      typeof body === "string" ||
      body instanceof FormData ||
      body instanceof Blob ||
      body instanceof ArrayBuffer ||
      body instanceof URLSearchParams ||
      ArrayBuffer.isView(body)
    ) {
      requestBody = body as BodyInit;
    } else if (body !== undefined) {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
      requestBody = JSON.stringify(body);
      if (requestBody === undefined) throw new Error();
    }
  } catch {
    throw new ApiError({ message: "Invalid request headers or body.", status: 0, code: "BAD_REQUEST" });
  }

  if (authenticated) {
    const token = await getSessionJwt().catch(() => null);
    if (!token?.trim() || /[^!-~]/.test(token)) {
      throw new ApiError({
        message: "You must be logged in to perform this action.",
        status: 401,
        code: "MISSING_SESSION",
      });
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: requestBody,
      signal: options.signal,
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });

    // Only expose known conflict messages. Other bodies could echo sensitive input.
    if (!response.ok) {
      let message = defaultMessageForStatus(response.status);
      if (response.status === 409) {
        const conflict = await response.json().catch(() => null);
        const known = [
          "You already borrowed this book",
          "No copies available",
          "Return all copies before deleting this book",
          "Total copies cannot be less than borrowed copies",
          "Book changed. Refresh and retry",
          "Book changed or has outstanding copies",
        ];
        if (known.includes(conflict?.message)) message = conflict.message;
      }
      throw new ApiError({
        message,
        status: response.status,
        code: statusToCode(response.status),
      });
    }

    return (await parseResponseBody(response, options.expectJson !== false)) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    const isAbort =
      (error instanceof DOMException && error.name === "AbortError") ||
      (error instanceof Error && error.name === "AbortError");

    if (isAbort) {
      throw new ApiError({
        message: "The request was cancelled.",
        status: 0,
        code: "NETWORK_ERROR",
      });
    }

    throw new ApiError({
      message: "Unable to reach the server. Please check your connection and try again.",
      status: 0,
      code: "NETWORK_ERROR",
    });
  }
}

/**
 * Makes a public API request to the configured BookNook backend.
 * Only relative paths (starting with "/") are accepted.
 */
export async function publicApiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  return request<T>(path, options);
}

/**
 * Makes an authenticated API request using the current BetterAuth session JWT.
 * The JWT is kept in memory only and is never stored in browser storage.
 * Only relative paths (starting with "/") are accepted.
 */
export async function authenticatedApiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  return request<T>(path, options, true);
}

export const api = {
  public: {
    get: <T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) =>
      publicApiRequest<T>(path, { ...options, method: "GET" }),
    post: <T>(
      path: string,
      body?: unknown,
      options: Omit<ApiRequestOptions, "method" | "body"> = {},
    ) => publicApiRequest<T>(path, { ...options, method: "POST", body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options: Omit<ApiRequestOptions, "method" | "body"> = {},
    ) => publicApiRequest<T>(path, { ...options, method: "PATCH", body }),
    delete: <T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) =>
      publicApiRequest<T>(path, { ...options, method: "DELETE" }),
  },
  auth: {
    get: <T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) =>
      authenticatedApiRequest<T>(path, { ...options, method: "GET" }),
    post: <T>(
      path: string,
      body?: unknown,
      options: Omit<ApiRequestOptions, "method" | "body"> = {},
    ) => authenticatedApiRequest<T>(path, { ...options, method: "POST", body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options: Omit<ApiRequestOptions, "method" | "body"> = {},
    ) => authenticatedApiRequest<T>(path, { ...options, method: "PATCH", body }),
    delete: <T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) =>
      authenticatedApiRequest<T>(path, { ...options, method: "DELETE" }),
  },
};
