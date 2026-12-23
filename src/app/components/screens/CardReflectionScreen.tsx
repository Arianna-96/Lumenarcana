import { useState } from "react";
import { Maximize2, Moon, RotateCw } from "lucide-react";
import { CARD_IMAGES } from "../../data/cardImages";
import { findCard } from "../../data/cards";
import type { Reading } from "../../data/history";
import { CelestialFrame, DateLabel } from "../Celestial";
import { CardModal } from "../Modal";

interface CardReflectionScreenProps {
  reading: Reading;
  reveal: boolean;
  onRetry: () => void;
}

export function CardReflectionScreen({ reading, reveal, onRetry }: CardReflectionScreenProps) {
  const [expanded, setExpanded] = useState(false);
  const card = findCard(reading.cardId)!;
  const pending = reading.status === "pending";

  return (
    <div className={reveal ? "spread reading reveal" : "spread reading"}>
      <CelestialFrame>
        <button className="drawn-card" aria-label={`Enlarge ${card.name}`} aria-haspopup="dialog"
          onClick={() => setExpanded(true)}>
          <span className="turn">
            <img className="arcana" src={CARD_IMAGES[card.id]} alt={card.name} />
          </span>
          <span className="zoom"><Maximize2 size={16} /></span>
        </button>
      </CelestialFrame>
      <article className="copy">
        <DateLabel date={reading.date} sign={reading.sign} />
        <h1>{card.name}</h1>
        <div aria-live="polite" aria-atomic="true">
          {pending ? (
            <p className="pending">Preparing your reflection…</p>
          ) : (
            <>
              <p className="reflection">{reading.reflection}</p>
              <div className="rule" aria-hidden="true">✦</div>
              <p className="question">{reading.question}</p>
            </>
          )}
        </div>
        {reading.status === "fallback" ? (
          <div className="fallback">
            <p role="status">Personalization is unavailable. You’re seeing the card’s own meaning.</p>
            <button className="text-action" onClick={onRetry}>
              <RotateCw size={15} /> Retry personalized reading
            </button>
          </div>
        ) : !pending && (
          <p className="tomorrow"><Moon size={16} /> Come back tomorrow for a new card.</p>
        )}
      </article>
      {expanded && <CardModal card={card} onClose={() => setExpanded(false)} />}
    </div>
  );
}
