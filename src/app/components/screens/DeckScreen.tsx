import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Pointer, Shuffle } from "lucide-react";
import back from "../../../assets/card-back.jpg";
import { CARD_IMAGES } from "../../data/cardImages";
import type { TarotCard } from "../../data/cards";
import { HAND_SIZE, nearestCard } from "../../data/deck";
import { shuffleTiming, useShuffle } from "../../hooks/useShuffle";
import { useRitualSound } from "../Sound";
import { DateLabel } from "../Celestial";
import { PrimaryAction } from "../PrimaryAction";

const releaseHint = "Release to spread the cards.";
// Keep the same card backs mounted from the untouched stack through the deal.
const positions = Array.from({ length: HAND_SIZE }, (_, index) => index - (HAND_SIZE - 1) / 2);

interface DeckScreenProps {
  date: string;
  sign: string;
  leaving: boolean;
  onCardPicked: (card: TarotCard, origin: DOMRect) => void;
}

function DeckSky() {
  return (
    <svg className="deck-sky" viewBox="0 0 1000 500" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth=".9">
        <ellipse cx="500" cy="250" rx="473" ry="155" transform="rotate(-9 500 250)" opacity=".41" />
        <ellipse cx="500" cy="250" rx="474" ry="154" transform="rotate(9 500 250)" opacity=".3" />
        <ellipse cx="500" cy="250" rx="430" ry="214" strokeDasharray="1 7" opacity=".66" />
        <circle cx="142" cy="132" r="4" fill="var(--midnight)" />
        <circle cx="858" cy="132" r="3" fill="currentColor" />
        <circle cx="895" cy="363" r="3" fill="currentColor" />
      </g>
      <ellipse className="shuffle-orbit" cx="500" cy="250" rx="473" ry="155" transform="rotate(-9 500 250)"
        stroke="currentColor" strokeWidth="2" pathLength="100" />
      <g fill="currentColor">
        <defs><path id="deck-star" d="M0 -17Q1 -2 12 0Q1 2 0 17Q-1 2 -12 0Q-1 -2 0 -17" /></defs>
        <use href="#deck-star" transform="translate(207 74) scale(.8)" />
        <use href="#deck-star" transform="translate(803 74)" />
        <use href="#deck-star" transform="translate(825 58) scale(.37)" />
        <use href="#deck-star" transform="translate(61 303) scale(.62)" />
        <use href="#deck-star" transform="translate(730 419) scale(.55)" />
      </g>
    </svg>
  );
}

export function DeckScreen({ date, sign, leaving, onCardPicked }: DeckScreenProps) {
  const { hand, phase, busy, holding, round, controls, shuffle } = useShuffle();
  const sound = useRitualSound();
  const [selected, setSelected] = useState<number | null>(null);
  const [scrub, setScrub] = useState<number | null>(null);
  const origin = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);
  const gesture = useRef<{ start: number; centers: number[]; index?: number } | null>(null);
  const active = scrub ?? selected;
  const locked = phase !== "open" || leaving;
  const stacked = phase === "stacked";
  const spread = phase === "open" || phase === "deal";

  useEffect(() => {
    if (phase === "mix") sound.cue("mix", round % 2 ? -1 : 1);
    if (phase === "deal" || (phase === "open" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      sound.cue("spread");
    }
  }, [phase, round, sound]);

  useEffect(() => {
    if (active !== null) sound.cue("lift", active - 2);
  }, [active, sound]);

  useEffect(() => {
    if (phase === "open" && actions.current?.querySelector(".primary:focus-visible")) {
      slots.current[0]?.focus({ preventScroll: true });
    }
  }, [phase]);

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (locked || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const centers = slots.current.map((node) => {
      const rect = node!.getBoundingClientRect();
      return rect.left + rect.width / 2;
    });
    gesture.current = { start: event.clientX, centers };
  }

  function browse(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || !event.isPrimary || !event.buttons || locked) return;
    if (drag.index === undefined && Math.abs(event.clientX - drag.start) < 7) return;
    drag.index = nearestCard(event.clientX, drag.centers);
    setScrub(drag.index);
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return;
    if (!locked && gesture.current?.index !== undefined) {
      setSelected(gesture.current.index);
      slots.current[gesture.current.index]?.focus({ preventScroll: true });
    }
    setScrub(null);
  }

  function choose(index: number, keyboard: boolean) {
    if (!locked && (keyboard || gesture.current?.index === undefined)) {
      setSelected(selected === index ? null : index);
    }
    gesture.current = null;
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next: Record<string, number> = {
      ArrowLeft: (index + HAND_SIZE - 1) % HAND_SIZE,
      ArrowRight: (index + 1) % HAND_SIZE,
      Home: 0, End: HAND_SIZE - 1,
    };
    if (event.key === "Escape") setSelected(null);
    if (!Object.hasOwn(next, event.key)) return;
    event.preventDefault();
    slots.current[next[event.key]]?.focus({ preventScroll: true });
  }

  function reshuffle() {
    if (locked) return;
    setSelected(null);
    shuffle();
    actions.current?.querySelector("button")?.focus({ preventScroll: true });
  }

  function reveal() {
    if (locked || selected === null || !origin.current) return;
    sound.cue(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reveal" : "turn");
    onCardPicked(hand[selected], origin.current.getBoundingClientRect());
  }

  return (
    <section className="ritual" data-phase={leaving ? "leaving" : phase}
      data-picked={active !== null} style={shuffleTiming} aria-labelledby="ritual-title">
      <div className="ritual-intro">
        <DateLabel date={date} sign={sign} />
        <h1 id="ritual-title">{!spread ? "Shuffle the deck"
          : selected === null ? "Choose your card" : "Your card awaits"}</h1>
        <p>{!spread ? <>Take a breath. <span className={holding ? "release-hint" : undefined}>{holding ? releaseHint : "Bring a question to mind."}</span></>
          : selected === null ? <>Tap or slide across the cards. <span>Choose the one that draws you in.</span></>
          : <>Turn it over when you’re ready, <span>or choose another card.</span></>}</p>
      </div>
      <div className="tableau" role="group" aria-label={spread ? "Five face-down cards" : "Deck of cards"} aria-busy={busy}>
        <DeckSky />
        <div className="hand" ref={origin} aria-hidden={locked}>
          {positions.map((offset, index) => (
            <button key={index} ref={(node) => { slots.current[index] = node; }}
              className="ritual-card" aria-label={`Card ${index + 1} of ${HAND_SIZE}`}
              aria-pressed={selected === index} disabled={locked}
              data-raised={active === index}
              style={{ "--i": offset, "--depth": Math.abs(offset) } as CSSProperties}
              onPointerDown={begin} onPointerMove={browse} onPointerUp={end}
              onPointerCancel={() => { gesture.current = null; setScrub(null); }}
              onKeyDown={(event) => moveFocus(event, index)}
              onClick={(event) => choose(index, event.detail === 0)}>
              <span className="packet">
                <span className="card-lift">
                  <img className="arcana" draggable="false" alt="" src={back} />
                </span>
              </span>
            </button>
          ))}
        </div>
        {!spread && (
          <button type="button" className="shuffle-surface" tabIndex={-1} aria-label="Shuffle the deck"
            aria-describedby="shuffle-tip" aria-disabled={busy} {...controls} />
        )}
      </div>
      <div className="ritual-actions" ref={actions}>
        {selected === null ? (
          <>
            <PrimaryAction showArrow={phase === "open"} {...controls} aria-disabled={busy} aria-describedby="shuffle-tip">
              {busy ? "Shuffling…" : stacked ? (
                <>
                  <span className="hold-label">Press &amp; hold to shuffle <Pointer size={17} aria-hidden="true" /></span>
                  <span className="tap-label">Shuffle the deck</span>
                </>
              ) : "Shuffle again"}
            </PrimaryAction>
            <p className="shuffle-tip" id="shuffle-tip">
              {!busy && (
                <>
                  <span className="hold-label">{stacked ? "Or tap once for a quick shuffle." : "Press and hold to keep shuffling."}</span>
                  <span className="tap-label">{stacked ? "Tap to deal five cards." : "Shuffled. Choose a card or shuffle again."}</span>
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <PrimaryAction showArrow onClick={reveal} disabled={leaving}>Reveal your card</PrimaryAction>
            <button type="button" className="text-action" disabled={leaving} onClick={reshuffle}>
              <Shuffle size={16} aria-hidden="true" /> Shuffle again
            </button>
            <img className="card-preload" alt="" src={CARD_IMAGES[hand[selected].id]} />
          </>
        )}
        <span className="sr-only" role="status" aria-atomic="true">
          {holding ? releaseHint : busy ? "Shuffling the deck." : selected !== null ? `Card ${selected + 1} selected.`
            : round > 0 ? `Shuffle ${round} complete. Choose a card.` : ""}
        </span>
      </div>
    </section>
  );
}
