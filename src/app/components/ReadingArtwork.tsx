import { useLayoutEffect, useRef } from "react";
import { Maximize2 } from "lucide-react";
import { CARD_IMAGES } from "../data/cardImages";
import type { TarotCard } from "../data/cards";

const ticks = Array.from({ length: 120 }, (_, index) => {
  const angle = index * Math.PI / 60;
  const length = index % 5 === 0 ? 13 : index % 2 === 0 ? 7 : 4;
  const point = (r: number) => [Math.cos(angle) * r, Math.sin(angle) * r].map(v => v.toFixed(2)).join(" ");
  return `M${point(224)}L${point(224 - length)}`;
}).join("");

function Halo() {
  return (
    <svg className="reading-halo" viewBox="-280 -280 560 560" fill="none" aria-hidden="true">
      <defs>
        <path id="glint" fill="currentColor" d="M0 -15Q1 -2 10 0Q1 2 0 15Q-1 2 -10 0Q-1 -2 0 -15" />
        <g id="sun-rays" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
          <path d="M0 -20v7 M0 13v7 M-20 0h7 M13 0h7 M-12 -12l3 3 M9 9l3 3 M-12 12l3 -3 M9 -9l3 -3" />
        </g>
      </defs>
      <g stroke="currentColor" strokeWidth=".8">
        <circle r="242" strokeDasharray="1 6" opacity=".7" />
        <circle r="229" opacity=".57" />
        <path d={ticks} opacity=".53" />
        <circle r="188" opacity=".32" />
        <path opacity=".5" d="M-272 0H-150M150 0H272M0 -268V-214M0 214V268" />
        <circle cx="-229" r="26" fill="#211935" />
        <circle cx="229" r="26" fill="#211935" />
        <circle cx="229" r="8" fill="currentColor" />
        <circle cx="180" cy="142" r="4" fill="#211935" />
        <circle cx="-180" cy="-142" r="4" fill="#211935" />
      </g>
      <path d="M-224 -14A15 15 0 1 0 -216 8A14 14 0 0 1 -224 -14Z" fill="currentColor" />
      <use href="#glint" transform="translate(-222 -5) scale(.38)" />
      <use href="#sun-rays" x="229" />
      <use href="#sun-rays" transform="translate(229 0) rotate(22.5) scale(.84)" opacity=".8" />
      <use href="#glint" transform="translate(0 -252) scale(.85)" />
      <use href="#glint" transform="translate(0 252) scale(.6)" />
      <use href="#glint" transform="translate(186 -134) scale(1.25)" />
      <use href="#glint" transform="translate(200 -150) scale(.52)" />
      <use href="#glint" transform="translate(-186 134)" />
      <use href="#glint" transform="translate(-198 149) scale(.4)" />
    </svg>
  );
}

interface ArtworkProps {
  card: TarotCard;
  origin?: DOMRect;
  onEnlarge: () => void;
}

export function ReadingArtwork({ card, origin, onEnlarge }: ArtworkProps) {
  const artwork = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const node = artwork.current;
    if (!origin || !node?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = node.getBoundingClientRect();
    const dx = origin.left + (origin.width - target.width) / 2 - target.left;
    // The reading opens at the top even when the fan was scrolled.
    const dy = origin.top + (origin.height - target.height) / 2 - target.top - window.scrollY;
    const flight = node.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${origin.width / target.width})` },
      { transform: "none" },
    ], { duration: 840, easing: "cubic-bezier(.36,.03,.18,1)" });
    return () => flight.cancel();
  }, [origin]);

  return (
    <div className="reading-art">
      <Halo />
      <button ref={artwork} className="drawn-card" aria-label={`View larger image of ${card.name}`} aria-haspopup="dialog"
        onClick={onEnlarge}>
        <span className="turn">
          <img className="arcana" src={CARD_IMAGES[card.id]} alt={card.name} />
        </span>
        <span className="zoom"><Maximize2 size={15} aria-hidden="true" /> View larger</span>
      </button>
    </div>
  );
}
