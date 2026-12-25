import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { CARD_IMAGES } from "../data/cardImages";
import { monthOfReadings, readingMonths } from "../data/readingCalendar";
import type { ArchiveProps, IndexProps } from "./Archive";
import { ArchiveSelect, BookmarkAction } from "./ArchiveControls";
import { CelestialFrame } from "./Celestial";
import { PrimaryAction } from "./PrimaryAction";

interface CalendarProps extends Pick<IndexProps, "items" | "onOpen">,
  Pick<ArchiveProps, "pendingDate" | "bookmarks"> {
  initialMonth: string;
  onBack: () => void;
}

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fullDay = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

function moveDay(event: KeyboardEvent<HTMLTableElement>, select: (key: string) => void) {
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
  const current = buttons.indexOf(event.target as HTMLButtonElement);
  if (current < 0) return;
  let index: number;
  switch (event.key) {
    case "ArrowLeft": index = current - 1; break;
    case "ArrowRight": index = current + 1; break;
    case "Home": index = 0; break;
    case "End": index = buttons.length - 1; break;
    default: return;
  }
  event.preventDefault();
  const target = buttons[index];
  if (target) {
    target.focus();
    select(target.value);
  }
}

export function ReadingCalendar({ items, initialMonth, bookmarks, pendingDate, onOpen, onBack }: CalendarProps) {
  const months = useMemo(() => readingMonths(items), [items]);
  const preview = useRef<HTMLElement>(null);
  const grid = useRef<HTMLTableElement>(null);
  const [month, setMonth] = useState(initialMonth);
  const [key, setKey] = useState<string>();
  const current = months.includes(month) ? month : months[0];
  const monthIndex = months.indexOf(current);
  const calendar = monthOfReadings(items, current, key);
  if (!calendar) return null;
  const { selected, weeks, returning, count } = calendar;
  const { entry } = selected;

  function changeMonth(value: string) {
    setMonth(value);
    setKey(undefined);
  }

  function selectDay(value: string) {
    setKey(value);
    // On short screens bring the newly rendered question into view after a tap.
    requestAnimationFrame(() => {
      const element = preview.current;
      if (element && element.getBoundingClientRect().top > window.innerHeight - 160) {
        element.scrollIntoView({
          block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }
    });
  }

  function revisit(value: string) {
    setKey(value);
    // The date shortcut disappears once selected. Give focus to the corresponding day.
    const days = grid.current?.querySelectorAll("button") ?? [];
    Array.from(days).find(button => button.value === value)?.focus({ preventScroll: true });
  }

  return (
    <section className="calendar-view">
      <button className="text-action archive-back" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to readings
      </button>
      <div className="calendar-spread">
        <div className="calendar-sheet">
          <p className="eyebrow"><span aria-hidden="true">✦</span> Your month in cards</p>
          <div className="calendar-heading">
            <h1>
              {months.length > 1 ? (
                <ArchiveSelect label="Choose month" display={current} value={current} onChange={changeMonth}>
                  {months.map(name => <option key={name}>{name}</option>)}
                </ArchiveSelect>
              ) : current}
            </h1>
            {months.length > 1 && (
              <div className="month-paging">
                <button aria-label="Previous month with readings" disabled={monthIndex === months.length - 1}
                  onClick={() => changeMonth(months[monthIndex + 1])}><ChevronLeft aria-hidden="true" /></button>
                <button aria-label="Next month with readings" disabled={monthIndex === 0}
                  onClick={() => changeMonth(months[monthIndex - 1])}><ChevronRight aria-hidden="true" /></button>
              </div>
            )}
          </div>
          <table ref={grid} className="month-grid" aria-label={current + " readings"}
            onKeyDown={event => moveDay(event, setKey)}>
            <caption className="sr-only">Use the left and right arrow keys to move between readings.</caption>
            <thead>
              <tr>{weekdays.map(name => <th scope="col" key={name}>{name}</th>)}</tr>
            </thead>
            <tbody>
              {weeks.map((week, row) => (
                <tr key={row}>
                  {week.map((cell, column) => {
                    const item = cell?.item;
                    if (!cell || !item) return <td key={column}><span>{cell?.day}</span></td>;
                    const active = selected.key === item.key;
                    return (
                      <td key={column}>
                        <button aria-label={item.entry.cardName + ", " + item.label}
                          value={item.key} tabIndex={active ? 0 : -1}
                          aria-pressed={active} data-related={!active && item.entry.cardId === entry.cardId}
                          onClick={() => selectDay(item.key)}>
                          <span>{cell.day}</span>
                          <img alt="" src={CARD_IMAGES[item.entry.cardId]} />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="calendar-key">
            {count} {count === 1 ? "reading" : "readings"}
            {returning.length > 0 && <span><i aria-hidden="true">✦</i> Same card</span>}
          </p>
        </div>
        <article ref={preview} className="calendar-day" aria-label="Selected reading">
          <CelestialFrame>
            <img key={entry.cardId} className="arcana" alt="" src={CARD_IMAGES[entry.cardId]} />
          </CelestialFrame>
          <div className="calendar-caption">
            <div aria-live="polite" aria-atomic="true">
              <p className="eyebrow">{fullDay.format(selected.timestamp)}</p>
              <h2>{entry.cardName}</h2>
              <p className="calendar-question">{entry.date === pendingDate ? "Preparing your reading…" : entry.question}</p>
            </div>
            {returning.length > 0 && (
              <div className="return-dates">
                <span>Also drawn on</span>
                {returning.map(item => (
                  <button key={item.key} aria-label={"Show " + item.label} onClick={() => revisit(item.key)}>
                    {shortDate.format(item.timestamp)}
                  </button>
                ))}
              </div>
            )}
            <div className="calendar-actions">
              <PrimaryAction showArrow onClick={event => onOpen(selected, event.currentTarget)}>
                Open reading
              </PrimaryAction>
              <BookmarkAction item={selected} bookmarks={bookmarks} />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
