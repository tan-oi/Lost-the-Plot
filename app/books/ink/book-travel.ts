import { middleOf, type Box } from "./math";

// The book itself travels between the pages, so you never lose it.

const travel = { duration: 700, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" };
const slowTravel = { ...travel, duration: 800 };

/** The book starts where it was on the last page, and flies to its new place. `width` is its new width. */
export function flyIn(book: HTMLElement | undefined, from: Box, width: number) {
  if (!book || width === 0) return;
  const start = middleOf(from);
  const end = middleOf(book.getBoundingClientRect());
  const scale = from.width / width;
  const first = { translate: `${start.x - end.x}px ${start.y - end.y}px`, scale };
  book.animate([first, { translate: "0 0", scale: 1 }], travel);
}

/** After a film, the book comes up from below and stands in it. */
export function riseUp(book: HTMLElement | undefined) {
  const first = { translate: "0 60vh", opacity: 0 };
  book?.animate([first, { translate: "0 0", opacity: 1 }], slowTravel);
}
