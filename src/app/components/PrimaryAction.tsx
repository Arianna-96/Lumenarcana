import type { ComponentProps, ReactNode } from "react";

type PrimaryActionProps = Omit<ComponentProps<"button">, "children" | "className" | "ref"> & {
  children: ReactNode;
  showArrow?: boolean;
};

function TrailingArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"
      stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
      <path d="M2.5 9h12.5M9.75 3.75 15 9l-5.25 5.25" />
    </svg>
  );
}

export function PrimaryAction({ children, type = "button", showArrow, ...props }: PrimaryActionProps) {
  return (
    <button className="primary" type={type} {...props}>
      <span>{children}</span>
      {showArrow && <TrailingArrow />}
    </button>
  );
}
