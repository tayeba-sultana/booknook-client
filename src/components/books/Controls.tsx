"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "react-toastify";
import type { Reader } from "@/lib/books";
import { message } from "./Resource";

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState("");
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setErrorText("");
    try {
      await task();
    } catch (error) {
      setErrorText(message(error));
      toast.error(message(error));
    } finally {
      setBusy(false);
    }
  }
  return { busy, run, errorText };
}

export function ReaderFields({ reader }: { reader: Reader }) {
  return <div className="book-fields grid gap-4 sm:col-span-2 sm:grid-cols-2">
    <label>Name<input readOnly className="input w-full bg-base-200" value={reader.name} /></label>
    <label>Email<input readOnly className="input w-full bg-base-200" value={reader.email} /></label>
  </div>;
}

export function Modal({ title, close, busy, children }: {
  title: string; close: () => void; busy: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-label={title} className="modal" onCancel={event => {
    event.preventDefault();
    if (!busy) close();
  }}>
    <div className="modal-box max-w-2xl space-y-5 wrap-anywhere">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-heading text-2xl font-bold text-primary">{title}</h2>
        <button className="btn btn-ghost" disabled={busy} onClick={close}>Cancel</button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function ActionButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return <button disabled={busy} className="btn btn-primary">
    {busy && <span className="loading loading-spinner loading-sm" />}{children}
  </button>;
}
