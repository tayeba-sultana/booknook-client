import { getAuth } from "@/lib/auth";

function failure(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return failure("Invalid upload origin.", 403);
  }
  const auth = await getAuth().catch(() => null);
  if (!auth) return failure("Authentication is temporarily unavailable.", 503);
  const session = await auth.api.getSession({
    headers: request.headers, query: { disableCookieCache: true },
  }).catch(() => undefined);
  if (session === undefined) return failure("Unable to verify your session.", 503);
  if (!session?.user) return failure("Please log in to upload a cover.", 401);

  const length = Number(request.headers.get("content-length"));
  if (!length || length > 4 * 1024 * 1024) return failure("Choose a cover up to 4 MB.", 413);
  const bytes = Buffer.from(await request.arrayBuffer());
  const mime = request.headers.get("content-type");
  const valid = (mime === "image/jpeg" && bytes.subarray(0, 3).toString("hex") === "ffd8ff") ||
    (mime === "image/png" && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
    (mime === "image/webp" && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP");
  if (!valid || bytes.length !== length) return failure("Use a JPEG, PNG or WebP cover.", 400);

  const key = process.env.IMGBB_API_KEY;
  if (!key) return failure("Cover uploads need IMGBB_API_KEY on the server.", 503);
  const body = new FormData();
  body.set("key", key);
  body.set("image", new Blob([new Uint8Array(bytes)], { type: mime }), "cover." + mime.slice(6));
  try {
    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST", body, redirect: "error", signal: AbortSignal.timeout(20000),
    });
    const url = (await response.json()).data?.url;
    if (response.ok && typeof url === "string" && url.startsWith("https://")) {
      return Response.json({ url });
    }
  } catch {
    // Keep upstream error details private.
  }
  return failure("Cover upload failed. Check the image and try again.", 502);
}
