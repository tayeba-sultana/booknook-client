import { requireAuth } from "@/lib/require-auth";
import MyBooks from "@/components/books/MyBooks";

export const metadata = { title: "My Books | BookNook" };

export default async function Page() {
  const { user } = await requireAuth("/my-books");

  return <main className="library">
    <h1>My Books</h1>
    <MyBooks reader={{ name: user.name, email: user.email }} />
  </main>;
}
