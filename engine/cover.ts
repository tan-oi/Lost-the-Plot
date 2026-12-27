/**
 * A scene builds up first, and the next one slides in at its end.
 * This gives the calm part in between.
 */
export function findCover(start: number, end: number) {
  const seconds = end - start;
  return { from: start + seconds * 0.55, to: start + seconds * 0.85 };
}
