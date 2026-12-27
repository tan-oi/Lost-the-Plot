import type { ReactNode } from "react";

/** The dark background of our own test pages, /engine and /record. */
export function TestPage({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-[#1b0f4a] text-white">{children}</div>;
}
