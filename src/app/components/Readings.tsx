import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Feather, Search, X } from "lucide-react";
import { useNotebook } from "./Notebook";
import { noteKey } from "../data/notes";
import { filterReadings, indexNotes } from "../data/archive";
import { CARD_IMAGES } from "../data/cardImages";
import type { ArchiveProps, IndexProps } from "./Archive";
import { ArchiveHeading, ArchiveSelect, BookmarkAction } from "./ArchiveControls";
import { PrimaryAction } from "./PrimaryAction";

const pageSize = 12;

export function Readings({ items, bookmarks, pendingDate, onOpen, onToday, onCalendar }:
  IndexProps & Pick<ArchiveProps, "bookmarks" | "pendingDate"> & {
    onCalendar: (month: string, trigger: HTMLButtonElement) => void;
  }) {
  const { notes, open, unavailable } = useNotebook();
  const indexedNotes = useMemo(() => indexNotes(notes), [notes]);
  const [filter, setFilter] = useState<"all" | "bookmarks" | "notes">("all");
  const showingNotes = filter === "notes";
  const [month, setMonth] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const months = useMemo(() => {
    const timeline = [...items, ...indexedNotes].sort((a, b) => b.timestamp - a.timestamp);
    return [...new Set(timeline.map(item => item.month))];
  }, [items, indexedNotes]);
  const matches = showingNotes ? filterReadings(indexedNotes, query, month)
    : filterReadings(items, query, month, filter === "bookmarks" ? bookmarks.keys : undefined);
  const subject = showingNotes ? "note" : "reading";
  const saved = items.filter(item => bookmarks.keys.has(item.key)).length;

  function changeFilter(next: typeof filter) {
    if (showingNotes && next !== "notes") setQuery("");
    setFilter(next);
    setLimit(pageSize);
  }

  function reset() {
    if (!showingNotes || !notes.size) setFilter("all");
    setMonth("");
    setQuery("");
    setLimit(pageSize);
  }

  return (
    <section className="archive readings">
      <div className="journal-heading">
        <ArchiveHeading title="Your readings" />
        {items.length > 0 && (
          <button className="text-action calendar-link" onClick={event => onCalendar(month, event.currentTarget)}>
            <CalendarDays size={18} strokeWidth={1.6} aria-hidden="true" /> Calendar
          </button>
        )}
      </div>
      {items.length === 0 && !notes.size ? (
        <div className="archive-empty">
          <p>Draw your first card to start your journal. Your readings will stay in this browser.</p>
          <PrimaryAction showArrow onClick={onToday}>Draw today’s card</PrimaryAction>
        </div>
      ) : (
        <>
          <div className="archive-toolbar">
            <div className="archive-filters" role="group" aria-label="Show readings">
              <button className="archive-filter" aria-pressed={filter === "all"}
                onClick={() => changeFilter("all")}>All readings</button>
              <button className="archive-filter" aria-pressed={filter === "bookmarks"}
                onClick={() => changeFilter("bookmarks")}>
                Bookmarks{saved > 0 && <span className="filter-count">{saved}</span>}
              </button>
              <button className="archive-filter" aria-pressed={showingNotes}
                onClick={() => changeFilter("notes")}>
                My notes{notes.size > 0 && <span className="filter-count">{notes.size}</span>}
              </button>
            </div>
            <div className="archive-tools">
              <div className="reading-search">
                <Search size={17} aria-hidden="true" />
                <input type="search" value={query} aria-label={`Search ${subject}s`} placeholder={`Search ${subject}s`}
                  onChange={event => { setQuery(event.target.value); setLimit(pageSize); }} />
                {query && <button aria-label="Clear search" onClick={() => { setQuery(""); setLimit(pageSize); }}>
                  <X size={15} aria-hidden="true" />
                </button>}
              </div>
              <ArchiveSelect label="Filter by month" display={month || "All months"} value={month}
                onChange={value => { setMonth(value); setLimit(pageSize); }}>
                <option value="">All months</option>
                {months.map(name => <option key={name}>{name}</option>)}
              </ArchiveSelect>
            </div>
          </div>
          <p className="sr-only" role="status">{matches.length} {subject}{matches.length !== 1 && "s"}</p>
          {!matches.length && (
            <div className="archive-empty">
              <p>{showingNotes && unavailable ? "Your browser couldn’t open your notes."
                : showingNotes && !notes.size ? "Choose “Write a note” below a reading’s question to keep your thoughts here."
                : filter === "bookmarks" && !saved ? "Use the bookmark beside a reading to find it here."
                : `No ${subject}s match your search.`}</p>
              <button className="text-action" onClick={reset}>
                {showingNotes && notes.size ? "Show all notes" : "Show all readings"}
              </button>
            </div>
          )}
          {matches.slice(0, limit).map((item, index) => {
            const { entry } = item;
            const hasNote = notes.has(noteKey(entry));
            const preview = "note" in item ? item.note.text
              : entry.date === pendingDate ? "Preparing your reading…" : entry.question;
            return (
              <div key={item.key}>
                {item.month !== matches[index - 1]?.month && <h2 className="archive-month eyebrow">{item.month}</h2>}
                <div className={showingNotes ? "journal-row has-note-preview" : "journal-row"}>
                  <button className="journal-link" onClick={event => {
                    if ("note" in item) open(item.note, true);
                    else onOpen(item, event.currentTarget);
                  }} aria-haspopup={showingNotes ? "dialog" : undefined}
                    aria-description={hasNote && !showingNotes ? "Includes a note" : undefined}
                    aria-label={`Read ${showingNotes ? "my note on " : ""}${entry.cardName}, ${item.label}`}>
                    <span className="journal-day">
                      <span>{item.day}</span>
                      <span>{item.weekday}</span>
                    </span>
                    <img className="thumbnail" src={CARD_IMAGES[entry.cardId]} loading="lazy" alt="" />
                    <span className="journal-copy">
                      <span className="card-title">{entry.cardName}
                        {hasNote && <Feather className="note-mark" size={16} aria-hidden="true" />}
                      </span>
                      <span className="excerpt">{preview}</span>
                    </span>
                    <ArrowRight className="journal-arrow" size={20} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  {!("note" in item) && <BookmarkAction item={item} bookmarks={bookmarks} />}
                </div>
              </div>
            );
          })}
          {matches.length > limit && <button className="text-action more-readings" onClick={() => setLimit(limit + pageSize)}>
            Show more {subject}s
          </button>}
        </>
      )}
    </section>
  );
}
