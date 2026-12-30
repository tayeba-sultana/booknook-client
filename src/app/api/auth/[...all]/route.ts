import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";

export const { GET, POST } = toNextJsHandler(async (request: Request) => {
  const auth = await getAuth().catch(() => null);
  if (!auth) {
    return Response.json(
      { message: "Authentication is temporarily unavailable. Please retry." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return auth.handler(request);
});
