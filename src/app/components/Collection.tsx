import { useMemo, useState } from "react";
import { collectionOf, type Order } from "../data/archive";
import { CARD_IMAGES } from "../data/cardImages";
import type { IndexProps } from "./Archive";
import { ArchiveHeading, ArchiveSelect } from "./ArchiveControls";
import { PrimaryAction } from "./PrimaryAction";
import reverse from "../../assets/undiscovered.svg";

const orders = { arcana: "Arcana order", recent: "Most recent", frequent: "Most drawn" };
const filters = ["All cards", "Discovered", "Hidden"] as const;

export function Collection({ items, onOpen, onToday }: IndexProps) {
  const [filter, setFilter] = useState<typeof filters[number]>("All cards");
  const [order, setOrder] = useState<Order>("recent");
  const deck = useMemo(() => collectionOf(items, order), [items, order]);
  const count = deck.filter(({ readings }) => readings.length).length;
  const shown = deck.filter(({ readings }) =>
    filter === "All cards" || Boolean(readings.length) === (filter === "Discovered"));

  return (
    <section className="archive collection">
      <ArchiveHeading title="Your collection">
        <p className="discovered-count">{count} of {deck.length} Major Arcana discovered</p>
        <div className="star-thread" aria-hidden="true">
          {deck.map(({ card }, i) => <span key={card.id} data-lit={i < count} />)}
        </div>
      </ArchiveHeading>
      {count === 0 ? (
        <div className="archive-empty">
          <p>Each new card you draw will appear here with its meaning and your past readings.</p>
          <PrimaryAction showArrow onClick={onToday}>Draw today’s card</PrimaryAction>
        </div>
      ) : (
        <div className="archive-toolbar">
          <div className="archive-filters" role="group" aria-label="Show cards">
            {filters.map(label => (
              <button key={label} className="archive-filter" aria-pressed={filter === label}
                onClick={() => setFilter(label)}>{label}</button>
            ))}
          </div>
          {filter !== "Hidden" && (
            <ArchiveSelect label="Sort cards" display={orders[order]} value={order}
              onChange={value => setOrder(value as Order)}>
              {Object.entries(orders).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </ArchiveSelect>
          )}
        </div>
      )}
      <p className="sr-only" role="status">{shown.length} {shown.length === 1 ? "card" : "cards"}</p>
      {!shown.length && (
        <div className="archive-empty">
          <p>You’ve discovered all {deck.length} Major Arcana.</p>
          <button className="text-action" onClick={() => setFilter("All cards")}>View all cards</button>
        </div>
      )}
      <ul className="gallery">
        {shown.map(({ card, readings }) => (
          <li key={card.id}>
            {readings.length ? (
              <button onClick={event => onOpen(readings[0], event.currentTarget)}>
                <img className="arcana" src={CARD_IMAGES[card.id]} loading="lazy" alt="" />
                <span className="card-title">{card.name}</span>
                <span className="draw-count">{readings.length} {readings.length === 1 ? "reading" : "readings"}</span>
              </button>
            ) : (
              <div className="undiscovered" aria-label={`Undiscovered card ${card.number}`} role="img">
                <img src={reverse} alt="" />
                <span className="numeral">{card.number}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
