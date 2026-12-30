"use client";

import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";

export function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please retry.";
}

export default function Resource<T>({ path, isPublic, children }: {
  path: string;
  isPublic?: boolean;
  children: (data: T, refresh: () => void) => ReactNode;
}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ data: T } | { error: string }>();
  function refresh() {
    setResult(undefined);
    setAttempt(n => n + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const client = isPublic ? api.public : api.auth;
    client.get<T>(path, { signal }).then(data => {
      if (data == null || typeof data !== "object") throw new Error("Invalid server response.");
      if (!signal.aborted) setResult({ data });
    }).catch(error => {
      if (!signal.aborted) setResult({ error: message(error) });
    });
    return () => controller.abort();
  }, [path, isPublic, attempt]);

  if (!result) return <div role="status" className="py-12 text-center text-primary">
    <span className="loading loading-spinner loading-lg" /><span className="sr-only">Loading</span>
  </div>;
  if ("error" in result) return <div role="alert" className="space-y-4 py-8 text-center">
    <p>{result.error}</p><button className="btn btn-outline btn-primary" onClick={refresh}>Try again</button>
  </div>;
  return children(result.data, refresh);
}
