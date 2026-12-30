import { requireAuth } from "@/lib/require-auth";
import MyBorrows from "@/components/books/MyBorrows";

export const metadata = { title: "My Borrows | BookNook" };

export default async function Page() {
  await requireAuth("/my-borrows");

  return <main className="library">
    <h1>My Borrows</h1>
    <MyBorrows />
  </main>;
}
