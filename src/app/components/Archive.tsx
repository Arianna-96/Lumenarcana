import { useState } from "react";
import { ChevronDown } from "lucide-react";
import back from "../../assets/card-back.jpg";
import { MAJOR_ARCANA, type TarotCard } from "../data/cards";
import { CARD_IMAGES } from "../data/cardImages";
import type { HistoryEntry } from "../data/history";
import { CardModal } from "./Modal";

interface ArchiveProps {
  entries: HistoryEntry[];
}

export function Readings({ entries, pendingDate }: ArchiveProps & { pendingDate?: string }) {
  return (
    <section className="archive readings">
      <h1>Your readings</h1>
      {!entries.length && <p>Your first reading will appear here after you draw a card.</p>}
      {[...entries].reverse().map((entry) => (
        <details key={entry.date}>
          <summary>
            <img className="thumbnail" src={CARD_IMAGES[entry.cardId]} loading="lazy" alt="" />
            <span>
              <span className="eyebrow">{new Date(entry.date).toLocaleDateString("en-US", {
                month: "long", day: "numeric", year: "numeric",
              })}</span>
              <span className="card-title">{entry.cardName}</span>
            </span>
            <ChevronDown size={20} />
          </summary>
          <div className="entry-copy" aria-live="polite">
            {entry.date === pendingDate ? <p>Preparing your reflection…</p> : (
              <>
                <p className="reflection">{entry.reflection}</p>
                <p className="question">{entry.question}</p>
              </>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}

export function Collection({ entries }: ArchiveProps) {
  const [expanded, setExpanded] = useState<TarotCard | null>(null);
  const discovered = new Set(entries.map((entry) => entry.cardId));

  return (
    <section className="archive collection">
      <h1>Your collection</h1>
      <p>{discovered.size} of {MAJOR_ARCANA.length} Major Arcana discovered</p>
      <ul className="gallery">
        {MAJOR_ARCANA.map((card) => (
          <li key={card.id}>
            {discovered.has(card.id) ? (
              <button onClick={() => setExpanded(card)} aria-haspopup="dialog">
                <img className="arcana" src={CARD_IMAGES[card.id]} alt={card.name} loading="lazy" />
              </button>
            ) : (
              <div className="undiscovered">
                <img className="arcana" src={back} alt="Undiscovered card" loading="lazy" />
              </div>
            )}
            <span className="numeral">{card.number}</span>
          </li>
        ))}
      </ul>
      {expanded && <CardModal card={expanded} onClose={() => setExpanded(null)} />}
    </section>
  );
}
