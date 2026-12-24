import { useEffect, useRef, useState, type CSSProperties, type ButtonHTMLAttributes } from "react";
import type { TarotCard } from "../data/cards";
import { dealHand, nextShufflePhase, type ShufflePhase } from "../data/deck";

const timing = { gather: 310, mix: 760, deal: 450 };

export const shuffleTiming = {
  "--gather": timing.gather + "ms",
  "--mix": timing.mix + "ms",
  "--deal": timing.deal + "ms",
} as CSSProperties;

export function useShuffle() {
  const [hand, setHand] = useState<TarotCard[]>([]);
  const [phase, setPhase] = useState<ShufflePhase>("stacked");
  const [round, setRound] = useState(0);
  const held = useRef(false);
  const [holding, setHolding] = useState(false);
  const busy = phase !== "stacked" && phase !== "open";

  function release() {
    held.current = false;
    setHolding(false);
  }

  useEffect(() => {
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", release);
    return () => {
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", release);
    };
  }, []);

  useEffect(() => {
    // Keep the release hint from flashing on quick taps.
    if (!busy || !held.current) return;
    const timer = window.setTimeout(() => setHolding(held.current), 200);
    return () => window.clearTimeout(timer);
  }, [busy]);

  useEffect(() => {
    if (phase === "stacked" || phase === "open") return;
    function advance() {
      const next = nextShufflePhase(phase, held.current);
      if (phase === "mix" && next === "mix") {
        setHand(dealHand());
        setRound((n) => n + 1);
      }
      setPhase(next);
    }

    // Finish the current pass before spreading the cards, even after a short tap.
    const timer = window.setTimeout(advance, timing[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, round]);

  function shuffle(hold = false) {
    if (busy) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    held.current = hold && !reduced;
    setHand(dealHand());
    setRound((n) => n + 1);
    setPhase(reduced ? "open" : nextShufflePhase(phase, held.current));
  }

  const controls: ButtonHTMLAttributes<HTMLButtonElement> = {
    onPointerDown(event) {
      if (busy || !event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      shuffle(true);
    },
    onPointerUp: release,
    onLostPointerCapture: release,
    onPointerCancel: release,
    onContextMenu: (event) => event.preventDefault(),
    onKeyDown(event) {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (!event.repeat) shuffle(true);
    },
    onKeyUp(event) {
      if (event.key === " " || event.key === "Enter") release();
    },
    onBlur: release,
    onClick(event) {
      // Assistive technology can dispatch a click with no prior press.
      if (event.detail === 0) shuffle();
    },
  };

  return { hand, phase, busy, holding, round, controls, shuffle };
}
