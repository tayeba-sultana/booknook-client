import Link from "next/link";
import { Catalog } from "@/components/books/BookCard";
import { BOOK_CATEGORIES } from "@/lib/book-categories";

export const metadata = { title: "All Books | BookNook" };

export default async function Books({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { search, category } = await searchParams;
  const query = new URLSearchParams();
  if (typeof search === "string" && search.trim()) query.set("search", search.trim());
  if (typeof category === "string" && category) query.set("category", category);

  return <main className="library">
    <h1>All Books</h1>
    <form key={query.toString()} action="/books" className="mb-8 flex flex-col gap-3 md:flex-row">
      <input name="search" type="search" aria-label="Search by title or author" placeholder="Search by title or author"
        defaultValue={query.get("search") ?? ""} maxLength={100} className="input w-full md:flex-1" />
      <select name="category" aria-label="Category" defaultValue={query.get("category") ?? ""} className="select w-full md:w-52">
        <option value="">All categories</option>
        {BOOK_CATEGORIES.map(category => <option key={category}>{category}</option>)}
      </select>
      <button className="btn btn-primary">Search</button>
      <Link href="/books" className="btn btn-outline btn-primary">Clear</Link>
    </form>
    <Catalog path={query.size ? "/books?" + query : "/books"} />
  </main>;
}
