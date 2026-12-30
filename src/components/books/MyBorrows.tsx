"use client";

import Link from "next/link";
import { toast } from "react-toastify";
import { api } from "@/lib/api-client";
import type { Borrow } from "@/lib/books";
import { Cover } from "./BookCard";
import { useAction } from "./Controls";
import Resource from "./Resource";

const dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export default function MyBorrows() {
  const { busy, run } = useAction();
  return <Resource<Borrow[]> path="/borrows">
    {(records, refresh) => records.length ?
      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead className="bg-primary text-primary-content">
            <tr><th>Cover</th><th>Title</th><th>Borrow date</th><th>Return date</th><th>Action</th></tr>
          </thead>
          <tbody>{records.map(record => <tr key={record._id}>
            <td><Cover src={record.bookImage} title={record.bookTitle} size="h-20 w-14" /></td>
            <td className="min-w-36 font-semibold wrap-anywhere">{record.bookTitle}</td>
            <td className="whitespace-nowrap">{dates.format(new Date(record.borrowDate))}</td>
            <td className="whitespace-nowrap">{dates.format(new Date(record.returnDate))}</td>
            <td><button disabled={busy} className="btn btn-primary whitespace-nowrap" onClick={() => run(async () => {
              await api.auth.delete("/borrows/" + record._id);
              toast.success("Book returned.");
              refresh();
            })}>Return Book</button></td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="text-center">No active borrows. <Link href="/books" className="link">Browse books</Link></p>}
  </Resource>;
}
