"use client";

import Link from "next/link";
import { notesForItem } from "@/lib/notes/links";
import { noteHref } from "@/lib/notes/model";
import { useNotes } from "@/lib/notes/use-notes";

/** "2 notes" under a plan item that notes are linked to; nothing when there are none. */
export function ItemNotes({ itemRef, className = "" }: { itemRef: string; className?: string }) {
  const list = notesForItem(useNotes(), itemRef);
  if (!list.length) return null;
  const href = list.length === 1 ? noteHref(list[0].id) : `/notes#item=${encodeURIComponent(itemRef)}`;
  return (
    <Link href={href} className={`inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline ${className}`}>
      <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 2h10v16H5zM8 6h4M8 9h4M8 12h2" />
      </svg>
      {list.length === 1 ? "1 note" : `${list.length} notes`}
    </Link>
  );
}
