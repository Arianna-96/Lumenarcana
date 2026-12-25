import type { ReactNode } from "react";
import { Bookmark, ChevronDown } from "lucide-react";
import type { IndexedReading } from "../data/archive";
import type { ArchiveProps } from "./Archive";

export function ArchiveHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="archive-heading">
      <svg width="174" height="32" viewBox="0 0 174 32" fill="currentColor" aria-hidden="true">
        <path d="M2 16h52m66 0h52" stroke="currentColor" opacity=".58" strokeWidth=".8" />
        <path d="M58 16q7 0 8-10 1 10 8 10-7 0-8 10-1-10-8-10m42 0q7 0 8-10 1 10 8 10-7 0-8 10-1-10-8-10"/>
        <path d="M92 3a13.6 13.6 0 1 0 7 19A12.6 12.6 0 0 1 92 3Z" />
        <path d="M89 12q5 0 5-7 0 7 5 7-5 0-5 7 0-7-5-7"/>
      </svg>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

export function ArchiveSelect({ label, display, value, onChange, children }: {
  label: string; display: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  return (
    <label className="archive-select">
      <span aria-hidden="true">{display}</span><ChevronDown size={16} aria-hidden="true" />
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

export function BookmarkAction({ item, bookmarks, withLabel }: {
  item: IndexedReading; bookmarks: ArchiveProps["bookmarks"]; withLabel?: boolean;
}) {
  const marked = bookmarks.keys.has(item.key);
  return (
    <button className={withLabel ? "bookmark-action bookmark-label" : "bookmark-action"} aria-pressed={marked}
      aria-label={withLabel ? undefined : `Bookmark ${item.entry.cardName}, ${item.label}`}
      title={marked ? "Remove bookmark" : "Bookmark reading"} onClick={event => {
        if (!marked && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          event.currentTarget.querySelector("svg")?.animate?.([
            { transform: "scale(1)" }, { transform: "scale(1.16) translateY(-2px)" }, { transform: "scale(1)" },
          ], { duration: 300, easing: "ease-out" });
        }
        bookmarks.toggle(item.key);
      }}>
      <Bookmark size={20} strokeWidth={1.5} fill={marked ? "currentColor" : "none"} aria-hidden="true" />
      {withLabel && (marked ? "Bookmarked" : "Bookmark this reading")}
    </button>
  );
}
