"use client";

import { toast } from "react-toastify";
import { api } from "@/lib/api-client";
import { BOOK_CATEGORIES } from "@/lib/book-categories";
import type { Book, Reader } from "@/lib/books";
import { ActionButton, ReaderFields, useAction } from "./Controls";
import { Cover } from "./BookCard";

async function upload(file: File) {
  if (file.size > 4 * 1024 * 1024) throw new Error("Choose a cover up to 4 MB.");
  const response = await fetch("/api/upload", { method: "POST", body: file });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.url) throw new Error(result?.message || "Unable to upload this image.");
  return result.url as string;
}

export default function BookForm({ reader, book, saved, action }: {
  reader: Reader; book?: Book; saved?: () => void; action?: ReturnType<typeof useAction>;
}) {
  const localAction = useAction();
  const { busy, run } = action ?? localAction;
  return <form onSubmit={event => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    run(async () => {
      const text = (key: string) => String(fields.get(key) ?? "").trim();
      const title = text("title"), author = text("author"), description = text("description");
      if (!title || !author || !description) throw new Error("Please complete all text fields.");
      const file = fields.get("image");
      const image = file instanceof File && file.size ? await upload(file) : book?.image;
      if (!image) throw new Error("Choose a cover image.");
      const body = { title, author, description, category: text("category"), image, totalCopies: Number(text("totalCopies")) };
      if (book) await api.auth.patch("/books/" + book._id, body);
      else await api.auth.post("/books", body);
      toast.success(book ? "Book updated." : "Book added to the catalog.");
      form.reset();
      saved?.();
    });
  }}>
    <fieldset disabled={busy} className="book-fields grid min-w-0 gap-5 sm:grid-cols-2">
      <label>Title<input required name="title" defaultValue={book?.title} className="input w-full" /></label>
      <label>Author<input required name="author" defaultValue={book?.author} className="input w-full" /></label>
      <label>Category<select required name="category" defaultValue={book?.category ?? ""} className="select w-full">
        <option disabled value="">Select a category</option>
        {BOOK_CATEGORIES.map(item => <option key={item}>{item}</option>)}
      </select></label>
      <label>Total copies<input required type="number" name="totalCopies" min={book ? Math.max(1, book.totalCopies - book.availableCopies) : 1}
        max={Number.MAX_SAFE_INTEGER} defaultValue={book?.totalCopies ?? 1} className="input w-full" /></label>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        {book && <Cover src={book.image} title={book.title} size="h-20 w-14" />}
        <label className="flex-1">{book ? "Replace cover (optional)" : "Book cover"}
          <input required={!book} type="file" name="image" accept="image/jpeg,image/png,image/webp" className="file-input w-full" />
          <span className="text-xs font-normal text-muted">JPEG, PNG or WebP up to 4 MB</span>
        </label>
      </div>
      <label className="sm:col-span-2">Description<textarea required name="description" rows={4} defaultValue={book?.description} className="textarea w-full" /></label>
      <ReaderFields reader={reader} />
      {action?.errorText && <p role="alert" className="text-error sm:col-span-2">{action.errorText}</p>}
      <div className="sm:col-span-2"><ActionButton busy={busy}>{book ? "Save Changes" : "Add Book"}</ActionButton></div>
    </fieldset>
  </form>;
}
