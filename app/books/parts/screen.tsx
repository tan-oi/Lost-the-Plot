import type { ReactNode } from "react";

type Props = { name: string; className?: string; children: ReactNode };

// A new screen takes the focus. Without this, people who use a keyboard start at the top again.
const takeFocus = (screen: HTMLElement | null) => {
  if (screen && !screen.contains(document.activeElement)) screen.focus({ preventScroll: true });
};

/** One full screen of the app. It fades in. */
export function Screen({ name, className = "", children }: Props) {
  return (
    <section
      ref={takeFocus}
      tabIndex={-1}
      aria-label={name}
      className={`absolute inset-0 animate-appear outline-none motion-reduce:animate-none ${className}`}
    >
      {children}
    </section>
  );
}
