import { useEffect } from "react";
import { useRitualSound } from "../Sound";
import { Moon, RotateCw } from "lucide-react";
import { findCard } from "../../data/cards";
import type { Reading } from "../../data/history";
import { DateLabel } from "../Celestial";
import { ShareCard } from "../Story";
import { NoteAction } from "../Notebook";
import { ReadingLayout, ReadingText } from "../ReadingLayout";

interface CardReflectionScreenProps {
  reading: Reading;
  origin?: DOMRect;
  onRetry: () => void;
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
      <ReadingText reading={reading} />
      <NoteAction entry={reading} />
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
  const sound = useRitualSound();
  useEffect(() => {
    // The card turns face up halfway through its 940ms rotation, after an 80ms lead-in.
    if (!origin) return;
    const timer = window.setTimeout(() => sound.cue("reveal"), 550);
    return () => window.clearTimeout(timer);
  }, [origin, sound]);

  return (
    <ReadingLayout card={findCard(reading.cardId)!} origin={origin} readingLabel="Today’s reading"
      eyebrow={
        <div className="reading-day">
          <DateLabel date={reading.date} sign={reading.sign} />
          <ShareCard cardId={reading.cardId} date={reading.date} />
        </div>
      }>
      <div aria-live="polite" aria-atomic="true">
        <DailyReflection reading={reading} onRetry={onRetry} />
      </div>
    </ReadingLayout>
  );
}
