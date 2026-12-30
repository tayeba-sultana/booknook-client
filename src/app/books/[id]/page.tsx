import { requireAuth } from "@/lib/require-auth";
import Details from "@/components/books/Details";
import { notFound } from "next/navigation";

export const metadata = { title: "Book Details | BookNook" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireAuth(`/books/${encodeURIComponent(id)}`);
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  return <main className="library">
    <Details key={id} id={id} reader={{ name: user.name, email: user.email }} />
  </main>;
}
