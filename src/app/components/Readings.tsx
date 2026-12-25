import { useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { filterReadings } from "../data/archive";
import { CARD_IMAGES } from "../data/cardImages";
import type { ArchiveProps, IndexProps } from "./Archive";
import { ArchiveHeading, ArchiveSelect, BookmarkAction } from "./ArchiveControls";
import { PrimaryAction } from "./PrimaryAction";

const pageSize = 12;

export function Readings({ items, bookmarks, pendingDate, onOpen, onToday }:
  IndexProps & Pick<ArchiveProps, "bookmarks" | "pendingDate">) {
  const [bookmarked, setBookmarked] = useState(false);
  const [month, setMonth] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const months = [...new Set(items.map(item => item.month))];
  const matches = filterReadings(items, query, month, bookmarked ? bookmarks.keys : undefined);
  const saved = items.filter(item => bookmarks.keys.has(item.key)).length;

  function reset() {
    setBookmarked(false);
    setMonth("");
    setQuery("");
    setLimit(pageSize);
  }

  return (
    <section className="archive readings">
      <ArchiveHeading title="Your readings" />
      {items.length === 0 ? (
        <div className="archive-empty">
          <p>Draw your first card to start your journal. Your readings will stay in this browser.</p>
          <PrimaryAction showArrow onClick={onToday}>Draw today’s card</PrimaryAction>
        </div>
      ) : (
        <>
          <div className="archive-toolbar">
            <div className="archive-filters" role="group" aria-label="Show readings">
              <button className="archive-filter" aria-pressed={!bookmarked}
                onClick={() => { setBookmarked(false); setLimit(pageSize); }}>All readings</button>
              <button className="archive-filter" aria-pressed={bookmarked}
                onClick={() => { setBookmarked(true); setLimit(pageSize); }}>
                Bookmarks{saved > 0 && <span className="filter-count">{saved}</span>}
              </button>
            </div>
            <div className="archive-tools">
              <div className="reading-search">
                <Search size={17} aria-hidden="true" />
                <input type="search" value={query} aria-label="Search readings" placeholder="Search readings"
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
          <p className="sr-only" role="status">{matches.length} {matches.length === 1 ? "reading" : "readings"}</p>
          {!matches.length && (
            <div className="archive-empty">
              <p>{bookmarked && !saved ? "Use the bookmark beside a reading to find it here." : "No readings match your search."}</p>
              <button className="text-action" onClick={reset}>Show all readings</button>
            </div>
          )}
          {matches.slice(0, limit).map((item, index) => {
            const { entry } = item;
            return (
              <div key={item.key}>
                {item.month !== matches[index - 1]?.month && <h2 className="archive-month eyebrow">{item.month}</h2>}
                <div className="journal-row">
                  <button className="journal-link" onClick={event => onOpen(item, event.currentTarget)}
                    aria-label={`Read ${entry.cardName}, ${item.label}`}>
                    <span className="journal-day">
                      <span>{item.day}</span>
                      <span>{item.weekday}</span>
                    </span>
                    <img className="thumbnail" src={CARD_IMAGES[entry.cardId]} loading="lazy" alt="" />
                    <span className="journal-copy">
                      <span className="card-title">{entry.cardName}</span>
                      <span className="excerpt">{entry.date === pendingDate ? "Preparing your reading…" : entry.question}</span>
                    </span>
                    <ArrowRight className="journal-arrow" size={20} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  <BookmarkAction item={item} bookmarks={bookmarks} />
                </div>
              </div>
            );
          })}
          {matches.length > limit && <button className="text-action more-readings" onClick={() => setLimit(limit + pageSize)}>
            Show more readings
          </button>}
        </>
      )}
    </section>
  );
}
