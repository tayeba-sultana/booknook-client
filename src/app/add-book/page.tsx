import { requireAuth } from "@/lib/require-auth";
import BookForm from "@/components/books/BookForm";

export const metadata = { title: "Add Book | BookNook" };

export default async function Page() {
  const { user } = await requireAuth("/add-book");

  return <main className="library">
    <h1>Add Book</h1>
    <div className="card mx-auto max-w-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-8">
      <BookForm reader={{ name: user.name, email: user.email }} />
    </div>
  </main>;
}
