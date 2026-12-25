import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArchiveSelect, BookmarkAction } from "./ArchiveControls";
import { ArrowLeft } from "lucide-react";
import { indexReadings, type IndexedReading } from "../data/archive";
import { findCard } from "../data/cards";
import type { HistoryEntry } from "../data/history";
import { isSign } from "../data/zodiac";
import type { useBookmarks } from "../hooks/useBookmarks";
import { ReadingLayout, ReadingText } from "./ReadingLayout";
import { NoteAction } from "./Notebook";
import { Collection } from "./Collection";
import { Readings } from "./Readings";
import { ReadingCalendar } from "./ReadingCalendar";

export interface ArchiveProps {
  page: "Readings" | "Collection";
  entries: HistoryEntry[];
  pendingDate?: string;
  bookmarks: ReturnType<typeof useBookmarks>;
  onToday: () => void;
}

export interface IndexProps extends Pick<ArchiveProps, "onToday"> {
  items: IndexedReading[];
  onOpen: (item: IndexedReading, trigger: HTMLButtonElement) => void;
}

function ArchiveDetail({ item, items, page, bookmarks, pendingDate, onClose, fromCalendar }: {
  fromCalendar: boolean;
  item: IndexedReading; items: IndexedReading[]; onClose: () => void;
} & Pick<ArchiveProps, "page" | "bookmarks" | "pendingDate">) {
  const collection = page === "Collection";
  const card = findCard(item.entry.cardId)!;
  const dates = collection ? items.filter(other => other.entry.cardId === card.id) : [item];
  const [key, setKey] = useState(item.key);
  const selected = dates.find(other => other.key === key) ?? item;
  const { entry } = selected;
  const sign = "sign" in entry && isSign(entry.sign) ? entry.sign : null;
  const label = collection ? `First drawn ${dates[dates.length - 1].label}` : selected.label;

  return (
    <section className="archive-detail" aria-label={card.name}>
      <button className="text-action archive-back" onClick={onClose}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to {fromCalendar ? "calendar" : page.toLowerCase()}
      </button>
      <ReadingLayout card={card} meaningFirst={collection}
        readingLabel={dates.length > 1 ? `Your readings (${dates.length})` : "Your reading"}
        eyebrow={<p className="eyebrow">{label}{!collection && sign && <><span aria-hidden="true">✦</span>{sign}</>}</p>}>
        {collection && (
          <div className="entry-actions">
            {dates.length > 1 ? (
              <ArchiveSelect label="Reading date" display={selected.label} value={selected.key} onChange={setKey}>
                {dates.map(other => <option value={other.key} key={other.key}>{other.label}</option>)}
              </ArchiveSelect>
            ) : <span>{selected.label}</span>}
            <BookmarkAction item={selected} bookmarks={bookmarks} />
          </div>
        )}
        <div aria-live="polite">
          {entry.date === pendingDate ? <p>Preparing your reading…</p> : <ReadingText reading={entry} />}
        </div>
        <div className="reading-actions">
          {entry.date !== pendingDate && <NoteAction entry={entry} />}
          {!collection && <BookmarkAction item={selected} bookmarks={bookmarks} withLabel />}
        </div>
      </ReadingLayout>
    </section>
  );
}

export function Archive({ page, entries, bookmarks, pendingDate, onToday }: ArchiveProps) {
  const items = useMemo(() => indexReadings(entries), [entries]);
  const [selected, setSelected] = useState<string | null>(null);
  const current = items.find(item => item.key === selected);
  const [calendarMonth, setCalendarMonth] = useState<string | null>(null);
  const inCalendar = calendarMonth !== null;
  const listPosition = useRef<{ trigger: HTMLButtonElement; y: number } | null>(null);
  const returnTo = useRef<{ trigger: HTMLButtonElement; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  function open(item: IndexedReading, trigger: HTMLButtonElement) {
    returnTo.current = { trigger, y: window.scrollY };
    setSelected(item.key);
  }

  function showCalendar(month: string, trigger: HTMLButtonElement) {
    listPosition.current = { trigger, y: window.scrollY };
    setCalendarMonth(month);
  }

  useLayoutEffect(() => {
    if (inCalendar) {
      window.scrollTo(0, 0);
      root.current?.querySelector<HTMLButtonElement>(".calendar-view .archive-back")?.focus({ preventScroll: true });
    } else if (listPosition.current) {
      const { trigger, y } = listPosition.current;
      window.scrollTo(0, y);
      trigger.focus({ preventScroll: true });
      listPosition.current = null;
    }
  }, [inCalendar]);

  useLayoutEffect(() => {
    if (selected) {
      window.scrollTo(0, 0);
      root.current?.querySelector<HTMLButtonElement>(".archive-detail .archive-back")?.focus({ preventScroll: true });
    } else if (returnTo.current) {
      const { trigger, y } = returnTo.current;
      window.scrollTo(0, trigger.isConnected ? y : 0);
      const target = trigger.isConnected ? trigger : root.current?.querySelector<HTMLButtonElement>(".archive-filter[aria-pressed=true]");
      target?.focus({ preventScroll: true });
      returnTo.current = null;
    }
  }, [selected]);

  return (
    <div ref={root} className="archive-root">
      {!bookmarks.available && <p className="warning" role="status">Bookmarks are only available for this visit.</p>}
      <div hidden={!!current || inCalendar}>
        {page === "Readings"
          ? <Readings items={items} bookmarks={bookmarks} pendingDate={pendingDate} onOpen={open}
              onToday={onToday} onCalendar={showCalendar} />
          : <Collection items={items} onOpen={open} onToday={onToday} />}
      </div>
      {inCalendar && (
        <div hidden={!!current}>
          <ReadingCalendar items={items} initialMonth={calendarMonth} bookmarks={bookmarks} pendingDate={pendingDate}
            onOpen={open} onBack={() => setCalendarMonth(null)} />
        </div>
      )}
      {current && <ArchiveDetail page={page} item={current} items={items} bookmarks={bookmarks} fromCalendar={inCalendar}
        pendingDate={pendingDate} onClose={() => setSelected(null)} />}
    </div>
  );
}
