import type { ReactNode } from "react";

/**
 * Opens the app as a new page load. Not a `Link`: Next.js then hides the old page and keeps it.
 * When they come back to a hidden app, its workers start again, so a film is paid for twice.
 */
export function AppLink({ className, children }: { className: string; children: ReactNode }) {
  return (
    <a href="/books" className={className}>
      {children}
    </a>
  );
}
