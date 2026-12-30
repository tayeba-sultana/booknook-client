import type { Metadata } from "next";
import { requireAuth } from "@/lib/require-auth";

export const metadata: Metadata = {
  title: "My Books | BookNook",
  description: "View the books in your BookNook collection.",
};

export default async function MyBooksPage() {
  await requireAuth("/my-books");

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="card w-full max-w-2xl border border-base-300 bg-base-100 p-8 text-center shadow-sm sm:p-12">
        <span className="badge badge-soft badge-primary mb-4">Coming soon</span>
        <h1 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
          My Books
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base text-muted">
          Your personal BookNook collection will appear here soon.
        </p>
      </div>
    </main>
  );
}
