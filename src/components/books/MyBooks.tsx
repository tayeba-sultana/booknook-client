"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api-client";
import type { Book, Reader } from "@/lib/books";
import { BookCard } from "./BookCard";
import BookForm from "./BookForm";
import { Modal, useAction } from "./Controls";
import Resource from "./Resource";

function Manage({ book, reader, close, refresh, edit }: {
  book: Book; reader: Reader; close: () => void; refresh: () => void; edit: boolean;
}) {
  const action = useAction();
  function saved() {
    close();
    refresh();
  }
  return <Modal title={edit ? "Edit Book" : "Delete Book"} close={close} busy={action.busy}>
    {edit ? <BookForm book={book} reader={reader} saved={saved} action={action} /> : <>
      <p>Delete “{book.title}” from the catalog? This cannot be undone.</p>
      {action.errorText && <p role="alert" className="text-red-800">{action.errorText}</p>}
      <button className="btn btn-error" disabled={action.busy} onClick={() => action.run(async () => {
        await api.auth.delete("/books/" + book._id);
        toast.success("Book deleted.");
        saved();
      })}>{action.busy ? "Deleting…" : "Delete Book"}</button>
    </>}
  </Modal>;
}

export default function MyBooks({ reader }: { reader: Reader }) {
  const [selected, select] = useState<{ book: Book; edit: boolean }>();
  return <Resource<Book[]> path="/books?mine=true">
    {(books, refresh) => books.length ? <>
      <div className="book-grid">
        {books.map(book => <BookCard key={book._id} book={book}>
          <p>{book.availableCopies} of {book.totalCopies} available</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-outline btn-primary" onClick={() => select({ book, edit: true })}>Edit</button>
            <button className="btn btn-outline text-red-800" onClick={() => select({ book, edit: false })}>Delete</button>
          </div>
        </BookCard>)}
      </div>
      {selected && <Manage {...selected} reader={reader} refresh={refresh} close={() => select(undefined)} />}
    </> : <p className="text-center">Your collection is empty. <Link className="link" href="/add-book">Add your first book</Link></p>}
  </Resource>;
}
