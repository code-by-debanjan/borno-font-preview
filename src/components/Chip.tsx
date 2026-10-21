import type { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  primary?: boolean;
}

export function Chip({ active, primary, className = "", children, ...props }: Props) {
  return (
    <button
      type="button"
      className={`chip ${primary ? "chip-primary" : ""} ${className}`}
      aria-pressed={active}
      {...props}
    >
      {active !== undefined && <span className="chip-dot" aria-hidden="true" />}
      {children}
    </button>
  );
}
