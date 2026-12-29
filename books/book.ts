import type { KitName, Shapes, Voices } from "@/engine";

// What a book is, and every change we can make to one.
// These functions never change a book. They give back a new one.

/** One day of reading: what the person said, and the film we made from it. */
export type Clip = {
  id: string;
  words: string;
  /** The list that the engine draws. Small, so we can keep all of them. */
  film: object;
  /** A small picture of the last scene, as a data URL. Used for covers. */
  picture: string;
  /** Somebody reads every scene out loud. Older clips and our samples don't have this. */
  voices?: Voices;
};

/** What they said today. It gets its clip when the film is made. */
export type NextDay = { words: string; clip?: Clip };

export type Book = {
  id: string;
  title: string;
  author: string;
  /** The colour of the cover and the spine. It comes from the first clip. */
  colour: string;
  /** The look of the next films. Sarvam picks it on day one. Until then there is none. */
  style: KitName | null;
  /** What Open Library knows about it. It is missing while we still look. */
  info?: BookInfo;
  isFinished: boolean;
  hasMovie: boolean;
  /** Our own example book. A new visitor gets it, so there is something to watch. */
  isSample?: boolean;
  clips: Clip[];
  next: NextDay | null;
};

export type BookInfo =
  | { status: "found"; title: string; author: string; year?: number; subjects: string[] }
  | { status: "not found" };

const inkColour = "#0b0b0b";

export function newBook(title: string, author: string): Book {
  return {
    id: crypto.randomUUID(),
    title,
    author,
    colour: inkColour,
    style: null,
    isFinished: false,
    hasMovie: false,
    clips: [],
    next: null,
  };
}

/** Every drawing we have, from all films. The same name gets the same drawing again. */
export const drawingsIn = (books: Book[]): Shapes =>
  Object.assign(
    {},
    ...books.flatMap(clipsOf).map(({ film }) => (film as { drawn?: Shapes }).drawn),
  );

const clipsOf = ({ clips, next }: Book) => (next?.clip ? [...clips, next.clip] : clips);

export const dayOf = (book: Book) => book.clips.length + 1;
export const coverOf = (book: Book) => book.clips.at(-1)?.picture;
export const beingRead = (books: Book[]) => books.filter((book) => !book.isFinished);
export const finished = (books: Book[]) => books.filter((book) => book.isFinished);

export const say = (book: Book, words: string): Book => ({ ...book, next: { words } });
export const forgetWords = (book: Book): Book => ({ ...book, next: null });
/** Open Library found another book with the same name. */
export const forgetInfo = (book: Book): Book => ({ ...book, info: { status: "not found" } });
export const changeStyle = (book: Book): Book => ({
  ...book,
  style: book.style === "color" ? "paper" : "color",
});

/** Every clip keeps the look it was made in, also when the book gets another one. */
export const styleOf = ({ film }: Clip): KitName => ("scenes" in film ? "paper" : "color");

/** The film of today is ready, but nobody has seen it yet. */
export const addNextClip = (book: Book, clip: Clip): Book => ({
  ...book,
  next: { words: clip.words, clip },
});

/** They watch it now, so it joins the other days and becomes the cover. */
export function keepNextClip(book: Book, colour: string): Book {
  const clip = book.next?.clip;
  if (!clip) return book;
  const isFirst = book.clips.length === 0;
  return {
    ...book,
    colour: isFirst ? colour : book.colour,
    clips: [...book.clips, clip],
    next: null,
  };
}

export const finish = (book: Book): Book => ({ ...book, isFinished: true, hasMovie: false });
export const readAgain = (book: Book): Book => ({ ...book, isFinished: false, hasMovie: false });
export const addMovie = (book: Book): Book => ({ ...book, hasMovie: true });

// ---- The shelf: all books, the newest first ----

export function changeBook(books: Book[], id: string, change: (book: Book) => Book) {
  return books.map((book) => (book.id === id ? change(book) : book));
}

export const removeBook = (books: Book[], id: string) => books.filter((book) => book.id !== id);

export function moveToFront(books: Book[], id: string) {
  return [...books.filter((book) => book.id === id), ...books.filter((book) => book.id !== id)];
}
