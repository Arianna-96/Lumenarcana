import type { ComponentProps } from "react";

type PrimaryActionProps = Pick<ComponentProps<"button">, "type" | "onClick" | "disabled"> & {
  children: string;
};

export function PrimaryAction({ children, type = "button", ...props }: PrimaryActionProps) {
  return (
    <button className="primary" type={type} {...props}>
      {children}
      <svg width="35" height="14" viewBox="0 0 35 14" fill="none" aria-hidden="true">
        <path d="M3 7h30M25 1.5Q28 5.5 33 7Q28 8.5 25 12.5" stroke="currentColor" strokeWidth="1.25" />
        <path d="M0 7l3-2.25L6 7l-3 2.25Z" fill="currentColor" />
      </svg>
    </button>
  );
}
