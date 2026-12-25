// A fixed sky keeps the same star positions when navigating or drawing a card.
const stars = Array.from({ length: 225 }, (_, index) => {
  const n = index + 1;
  return <circle key={n} cx={(n * 137.5) % 1201} cy={(n * n * 79.1) % 797}
    r={n % 11 === 0 ? 1.35 : n % 3 === 0 ? 0.9 : 0.55} opacity={0.24 + (n % 7) * 0.1} />;
});

export function Background({ id = "stars" }: { id?: string }) {
  return (
    <div className="sky" aria-hidden="true">
      <svg width="100%" height="100%" fill="#ffe5c0">
        <defs>
          <pattern id={id} width="1200" height="800" patternUnits="userSpaceOnUse">
            {stars}
            <path d="M92 186l1.2 6 4.8 1-4.8 1-1.2 6-1.2-6-4.8-1 4.8-1Z" />
            <path d="M814 693l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}
