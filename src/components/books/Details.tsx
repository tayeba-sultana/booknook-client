"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api-client";
import type { Book, Reader } from "@/lib/books";
import { Cover } from "./BookCard";
import { Modal, ReaderFields, ActionButton, useAction } from "./Controls";
import Resource from "./Resource";

export default function Details({ id, reader }: { id: string; reader: Reader }) {
  const [open, setOpen] = useState(false);
  const { busy, run } = useAction();
  return <Resource<Book> path={"/books/" + id}>
    {(book, refresh) => <article className="mx-auto grid max-w-5xl gap-8 rounded-box border border-base-300 bg-base-100 p-5 shadow-sm md:grid-cols-[2fr_3fr] md:p-10">
      <Cover src={book.image} title={book.title} size="h-80 w-full md:h-[28rem]" />
      <div className="min-w-0 space-y-5 wrap-anywhere">
        <span className="badge badge-soft badge-primary">{book.category}</span>
        <h1 className="font-heading text-4xl font-bold text-primary">{book.title}</h1>
        <p className="text-lg">by {book.author}</p>
        <p className="whitespace-pre-wrap leading-relaxed">{book.description}</p>
        <div className="border-t border-base-300 pt-4">
          <p>Shared by <strong>{book.addedBy.name}</strong></p>
          <p className="text-muted">{book.addedBy.email}</p>
        </div>
        <p className="font-semibold">{book.availableCopies} of {book.totalCopies} copies available</p>
        <button className="btn btn-primary" disabled={book.availableCopies <= 0 || busy} onClick={() => setOpen(true)}>
          {book.availableCopies > 0 ? "Borrow This Book" : "Not Available"}
        </button>
      </div>
      {open && <Modal title="Borrow This Book" busy={busy} close={() => setOpen(false)}>
        <p>Borrow “{book.title}” for seven days?</p>
        <ReaderFields reader={reader} />
        <form onSubmit={event => {
          event.preventDefault();
          run(async () => {
            try {
              await api.auth.post("/borrows", { bookId: id });
              toast.success("Book borrowed. See My Borrows for the return date.");
            } finally {
              setOpen(false);
              refresh();
            }
          });
        }}>
          <ActionButton busy={busy}>Confirm Borrow</ActionButton>
        </form>
      </Modal>}
    </article>}
  </Resource>;
}
