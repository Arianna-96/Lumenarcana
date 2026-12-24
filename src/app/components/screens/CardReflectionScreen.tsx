import { useLayoutEffect, useRef, useState } from "react";
import { Maximize2, Moon, RotateCw } from "lucide-react";
import { CARD_IMAGES } from "../../data/cardImages";
import { findCard } from "../../data/cards";
import type { Reading } from "../../data/history";
import { CelestialFrame, DateLabel } from "../Celestial";
import { CardModal } from "../Modal";

interface CardReflectionScreenProps {
  reading: Reading;
  origin?: DOMRect;
  onRetry: () => void;
}

export function CardReflectionScreen({ reading, origin, onRetry }: CardReflectionScreenProps) {
  const [expanded, setExpanded] = useState(false);
  const card = findCard(reading.cardId)!;
  const pending = reading.status === "pending";
  const artwork = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const node = artwork.current;
    if (!origin || !node?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = node.getBoundingClientRect();
    const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
    // The new reading opens at the top even if the fan was scrolled.
    const dy = origin.top + origin.height / 2 - (target.top + window.scrollY + target.height / 2);
    const scale = origin.width / node.offsetWidth;
    const flight = node.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      { transform: "rotate(-5deg)" },
    ], { duration: 840, easing: "cubic-bezier(.36,.03,.18,1)" });
    return () => flight.cancel();
  }, [origin]);

  return (
    <div className={origin ? "spread reading reveal" : "spread reading"}>
      <CelestialFrame>
        <button ref={artwork} className="drawn-card" aria-label={`Enlarge ${card.name}`} aria-haspopup="dialog"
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
