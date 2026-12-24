import { useRef, useState, type KeyboardEvent } from "react";
import { Maximize2, Moon, RotateCw } from "lucide-react";
import { CARD_GUIDE } from "../../data/cardGuide";
import { findCard } from "../../data/cards";
import type { Reading } from "../../data/history";
import { readingParagraphs } from "../../data/readingParagraphs";
import { DateLabel } from "../Celestial";
import { CardModal } from "../Modal";
import { ReadingArtwork } from "../ReadingArtwork";

interface CardReflectionScreenProps {
  reading: Reading;
  origin?: DOMRect;
  onRetry: () => void;
}

const tabs = ["Today’s reading", "Card meaning"] as const;

function Highlight({ label, text }: { label: string; text: string }) {
  return (
    <div className="reading-highlight">
      <h2 className="eyebrow"><span aria-hidden="true">✦</span>{label}</h2>
      <p className="question">{text}</p>
    </div>
  );
}

function DailyReflection({ reading, onRetry }: Pick<CardReflectionScreenProps, "reading" | "onRetry">) {
  if (reading.status === "pending") {
    return (
      <div className="reading-pending">
        <span aria-hidden="true">✦</span>
        <p>Preparing your reading with today’s {reading.sign} horoscope…</p>
      </div>
    );
  }
  return (
    <>
      {readingParagraphs(reading.reflection).map((text, index) => (
        <p className="reflection" key={index}>{text}</p>
      ))}
      <Highlight label="A question for you" text={reading.question} />
      {reading.status === "fallback" ? (
        <div className="fallback">
          <p>Personalization is unavailable. You’re seeing a reflection based on your card alone.</p>
          <button className="text-action" onClick={onRetry}>
            <RotateCw size={15} aria-hidden="true" /> Retry personalized reading
          </button>
        </div>
      ) : (
        <p className="tomorrow"><Moon size={16} aria-hidden="true" /> A new card awaits tomorrow.</p>
      )}
    </>
  );
}

export function CardReflectionScreen({ reading, origin, onRetry }: CardReflectionScreenProps) {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const tabList = useRef<HTMLDivElement>(null);
  const card = findCard(reading.cardId)!;
  const guide = CARD_GUIDE[card.id];

  function switchTab(event: KeyboardEvent<HTMLButtonElement>) {
    let next: number;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      case "ArrowLeft": next = (active + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (active + 1) % tabs.length; break;
      default: return;
    }
    event.preventDefault();
    setActive(next);
    tabList.current?.querySelectorAll("button")[next].focus({ preventScroll: true });
  }

  return (
    <div className={origin ? "reading reveal" : "reading"}>
      <ReadingArtwork card={card} origin={origin} onEnlarge={() => setExpanded(true)} />
      <article className="reading-copy" aria-labelledby="card-name">
        <DateLabel date={reading.date} sign={reading.sign} />
        <h1 id="card-name" data-long={card.name.length > 14}>{card.name}</h1>
        <div className="reading-tabs" role="tablist" aria-label="About your card" ref={tabList}>
          {tabs.map((tab, index) => (
            <button type="button" key={tab} role="tab" id={`tab-${index}`} aria-selected={index === active}
              tabIndex={index === active ? 0 : -1} aria-controls={`panel-${index}`}
              onClick={() => setActive(index)} onKeyDown={switchTab}>
              {tab}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" tabIndex={0} hidden={active !== 0}>
          <div aria-live="polite" aria-atomic="true">
            <DailyReflection reading={reading} onRetry={onRetry} />
          </div>
        </div>
        <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabIndex={0} hidden={active !== 1}>
          <p className="reflection">{guide.meaning}</p>
          <Highlight label={guide.symbol} text={guide.detail} />
          <div className="card-caption">
            <p className="arcana-number">Major Arcana <span aria-hidden="true">✦</span> {card.number}</p>
            <button type="button" className="text-action" aria-haspopup="dialog" onClick={() => setExpanded(true)}>
              <Maximize2 size={15} aria-hidden="true" /> View artwork
            </button>
          </div>
        </div>
      </article>
      {expanded && <CardModal card={card} onClose={() => setExpanded(false)} />}
    </div>
  );
}
