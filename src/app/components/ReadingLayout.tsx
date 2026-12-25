import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { CARD_GUIDE } from "../data/cardGuide";
import type { TarotCard } from "../data/cards";
import type { Reflection } from "../data/reflections";
import { readingParagraphs } from "../data/readingParagraphs";
import { CardModal } from "./Modal";
import { ReadingArtwork } from "./ReadingArtwork";

function Highlight({ label, text }: { label: string; text: string }) {
  return (
    <div className="reading-highlight">
      <h2 className="eyebrow"><span aria-hidden="true">✦</span>{label}</h2>
      <p className="question">{text}</p>
    </div>
  );
}

export function ReadingText({ reading }: { reading: Reflection }) {
  return (
    <>
      {readingParagraphs(reading.reflection).map((text, index) => (
        <p className="reflection" key={index}>{text}</p>
      ))}
      <Highlight label="A question for you" text={reading.question} />
    </>
  );
}

interface LayoutProps {
  card: TarotCard;
  origin?: DOMRect;
  eyebrow: ReactNode;
  readingLabel: string;
  meaningFirst?: boolean;
  children: ReactNode;
}

export function ReadingLayout({ card, origin, eyebrow, readingLabel, meaningFirst, children }: LayoutProps) {
  const tabs = meaningFirst ? ["Card meaning", readingLabel] : [readingLabel, "Card meaning"];
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const tabList = useRef<HTMLDivElement>(null);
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
        {eyebrow}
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
        {tabs.map((tab, index) => (
          <div key={tab} role="tabpanel" id={`panel-${index}`} aria-labelledby={`tab-${index}`}
            tabIndex={0} hidden={active !== index}>
            {tab === readingLabel ? children : (
              <>
                <p className="reflection">{guide.meaning}</p>
                <Highlight label={guide.symbol} text={guide.detail} />
                <div className="card-caption">
                  <p className="arcana-number">Major Arcana <span aria-hidden="true">✦</span> {card.number}</p>
                  <button type="button" className="text-action" aria-haspopup="dialog" onClick={() => setExpanded(true)}>
                    <Maximize2 size={15} aria-hidden="true" /> View artwork
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </article>
      {expanded && <CardModal card={card} onClose={() => setExpanded(false)} />}
    </div>
  );
}
