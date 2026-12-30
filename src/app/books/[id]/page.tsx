import type { Metadata } from "next";
import { requireAuth } from "@/lib/require-auth";

export const metadata: Metadata = {
  title: "Book Details | BookNook",
  description: "View book details on BookNook.",
};

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAuth(`/books/${encodeURIComponent(id)}`);

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="card w-full max-w-2xl border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-12">
        <span className="badge badge-soft badge-primary mb-4">Coming soon</span>
        <h1 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
          Book Details
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base text-muted">
          Details for book <span className="font-semibold text-base-content">{id}</span> will
          be available here soon.
        </p>
      </div>
    </main>
  );
}
