"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FiBookOpen } from "react-icons/fi";
import type { Book } from "@/lib/books";
import Resource from "./Resource";

export function Cover({ src, title, size = "h-64 w-full" }: {
  src: string; title: string; size?: string;
}) {
  const [failed, setFailed] = useState("");
  return <div className={`grid place-items-center rounded-lg bg-base-200 text-primary ${size}`}>
    {src && failed !== src ?
      // eslint-disable-next-line @next/next/no-img-element -- Covers can come from different image hosts.
      <img src={src} alt={title + " cover"} loading="lazy" referrerPolicy="no-referrer"
        className={`rounded-lg object-contain ${size}`} onError={() => setFailed(src)} />
      : <FiBookOpen size={32} aria-label="Cover unavailable" />}
  </div>;
}

export function BookCard({ book, children }: { book: Book; children?: ReactNode }) {
  return <article className="card min-w-0 gap-4 border border-base-300 bg-base-100 p-5 shadow-sm">
    <Cover src={book.image} title={book.title} />
    <span className="badge badge-primary badge-soft">{book.category}</span>
    <div className="flex-1">
      <h3 className="line-clamp-2 min-h-14 font-heading text-xl font-bold wrap-anywhere text-primary">{book.title}</h3>
      <p className="truncate text-muted">by {book.author}</p>
    </div>
    <Link className="btn btn-primary" href={"/books/" + book._id}>View Details</Link>
    {children}
  </article>;
}

export function Catalog({ path }: { path: string }) {
  return <Resource<Book[]> key={path} path={path} isPublic>
    {books => books.length ?
      <div className="book-grid">{books.map(book => <BookCard key={book._id} book={book} />)}</div>
      : <p className="py-10 text-center">No books found. Try another search or check back soon.</p>}
  </Resource>;
}
