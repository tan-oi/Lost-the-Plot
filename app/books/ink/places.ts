import type { Box } from "./math";

// The canvas needs to know where the book and the orb are on the page.
// The screens tell it, with <div ref={bookPlace}>.

type Name = "book" | "bookCover" | "bookStage" | "frontBook" | "orb";
const elements = new Map<Name, HTMLElement>();
const lastTouched: { box: Box | null } = { box: null };

const remember = (name: Name) => (element: HTMLElement | null) => {
  if (element) elements.set(name, element);
  return () => void elements.delete(name);
};

export const bookPlace = remember("book");
export const bookCoverPlace = remember("bookCover");
export const bookStagePlace = remember("bookStage");
export const frontBookPlace = remember("frontBook");
export const orbPlace = remember("orb");

export const elementOf = (name: Name) => elements.get(name);
export const boxOf = (name: Name) => elements.get(name)?.getBoundingClientRect() ?? null;

/** Remembers what they pressed. The next film opens from there, and the book travels from there. */
export const touch = (element: Element) => (lastTouched.box = element.getBoundingClientRect());

/** Gives what they pressed, once. */
export function takeTouched() {
  const { box } = lastTouched;
  lastTouched.box = null;
  return box;
}
