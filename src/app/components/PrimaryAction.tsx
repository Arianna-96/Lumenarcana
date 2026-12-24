import type { ComponentProps } from "react";

type PrimaryActionProps = Pick<ComponentProps<"button">, "type" | "onClick" | "disabled"> & {
  children: string;
  showDeck?: boolean;
};

function DeckMark() {
  return (
    <svg className="deck-mark" width="18" height="18" viewBox="0 0 26 24" aria-hidden="true"
      stroke="currentColor" fill="var(--action-fill)" strokeWidth="1.85">
      <rect x="7.5" y="4" width="11" height="15" rx="1.6" />
      <rect x="7.5" y="4" width="11" height="15" rx="1.6" />
      <rect x="6.5" y="2.5" width="13" height="19" rx="2" />
      <path d="M13.7 8a4.1 4.1 0 1 0 3.2 6.2A4.25 4.25 0 0 1 13.7 8Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PrimaryAction({ children, type = "button", showDeck, ...props }: PrimaryActionProps) {
  return (
    <button className="primary" type={type} {...props}>
      <span>{children}</span>
      {showDeck && <DeckMark />}
    </button>
  );
}
