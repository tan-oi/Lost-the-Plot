import { fromCallback, fromPromise } from "xstate";
import type { Book, BookInfo } from "@/books/book";
import { makeClip, openClip, openMovie, type ClipOrder } from "@/books/clip-films";
import { loadPictures } from "@/books/pictures";
import { loadBooks } from "@/books/storage";
import { saveMp4, toBuffer, type Film } from "@/engine";
import { download } from "@/app/engine/download";
import { playFilm } from "@/app/engine/play-film";
import type { DictateMessage } from "@/voice/dictate";
import { listen } from "@/voice/listen";
import { voice } from "../ink/loudness";

const pageMoves = 1200; // milliseconds
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

// The slow work of the app. The machine starts these, and stops them when they are not needed.

export type OpenedFilm = { film: Film; music: AudioBuffer };
/** What somebody wants to watch: one day, or the whole movie. */
export type Showing = { kind: "clip"; index: number } | { kind: "movie" };

/**
 * The books of this browser. A new visitor gets one sample book.
 * With ?samples in the address: all our sample books, which are not saved.
 */
export const shelfLoader = fromPromise(async () => {
  const books = isSampleShelf() ? await loadSampleShelf() : await loadOwnShelf();
  await loadPictures(books.flatMap(picturesOf));
  return books;
});

export const isSampleShelf = () => new URLSearchParams(location.search).has("samples");

async function loadOwnShelf() {
  const books = await loadBooks();
  if (books.length > 0) return books;
  const { makeSampleBook } = await import("@/books/samples");
  return [makeSampleBook()];
}

async function loadSampleShelf() {
  const { makeSampleBooks } = await import("@/books/samples");
  return makeSampleBooks();
}

const picturesOf = ({ clips, next }: Book) =>
  [...clips, next?.clip].flatMap((clip) => (clip ? [clip.picture] : []));

export type MicrophoneEvent =
  | { type: "MICROPHONE_ON" }
  | { type: "HEARD"; message: DictateMessage }
  | { type: "MICROPHONE_FAILED"; problem: string };

export const microphone = fromCallback<{ type: "STOP" }>(({ sendBack, receive }) => {
  const send = (event: MicrophoneEvent) => sendBack(event);
  const opening = listen(
    (message) => send({ type: "HEARD", message }),
    (loudness) => (voice.loudness = loudness),
  );

  opening.then(
    () => send({ type: "MICROPHONE_ON" }),
    (error) => send({ type: "MICROPHONE_FAILED", problem: explain(error) }),
  );
  receive(() => void opening.then((listener) => listener.stop()));

  return function turnOff() {
    voice.loudness = 0;
    opening.then((listener) => listener.cancel()).catch(() => {});
  };
});

function explain(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "The mic is blocked here. Allow it, or type instead.";
  if (name === "NotFoundError") return "No mic found. You can type instead.";
  return "The mic did not start. Try again, or type instead.";
}

export type LookUpNews = { type: "LOOKED_UP"; bookId: string; info: BookInfo };

/** Looks up a new book, while they already use the app. If that breaks, the book is just not found. */
export const bookFinder = fromCallback<{ type: "none" }, Book>(({ input: book, sendBack }) => {
  const tell = (info: BookInfo) =>
    sendBack({ type: "LOOKED_UP", bookId: book.id, info } satisfies LookUpNews);

  askForBook(book).then(tell, (error) => {
    console.warn("Find book:", error);
    tell({ status: "not found" });
  });
});

async function askForBook({ title, author }: Book): Promise<BookInfo> {
  const response = await fetch("/api/find-book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, author }),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.problem);
  return answer;
}

export const clipMaker = fromPromise(({ input }: { input: ClipOrder }) => makeClip(input));

/**
 * The last film of a book. It moves behind the page of that book.
 * Opening a film keeps the browser busy, so we first wait until the page has moved in.
 */
export const roomOpener = fromPromise<Film | null, { book: Book }>(async ({ input }) => {
  const clip = input.book.clips.at(-1);
  await wait(pageMoves);
  return clip ? openClip(clip) : null;
});

export const filmOpener = fromPromise<OpenedFilm, { book: Book; showing: Showing }>(
  async ({ input: { book, showing } }) => {
    const film =
      showing.kind === "movie" ? await openMovie(book) : await openClip(book.clips[showing.index]);
    return { film, music: await toBuffer(film) };
  },
);

/** The film for the picture they can send. A poster takes its scenes from the last day. */
export const shareOpener = fromPromise<Film, { book: Book; showing: Showing }>(
  ({ input: { book, showing } }) =>
    openClip(showing.kind === "clip" ? book.clips[showing.index] : book.clips.at(-1)!),
);

export const player = fromCallback<{ type: "none" }, OpenedFilm>(({ sendBack, input }) =>
  playFilm({
    film: input.film,
    music: Promise.resolve(input.music),
    from: 0,
    onSecond: () => {},
    onEnd: () => sendBack({ type: "FILM_OVER" }),
  }),
);

export const videoSaver = fromCallback<{ type: "none" }, { film: Film }>(({ sendBack, input }) => {
  const stopper = new AbortController();
  const { film } = input;

  saveMp4(film, {
    signal: stopper.signal,
    onProgress: (part) => sendBack({ type: "VIDEO_PROGRESS", percent: Math.round(part * 100) }),
  }).then(
    (video) => {
      download(video, `${film.title}.mp4`);
      sendBack({ type: "VIDEO_SAVED" });
    },
    (error) => {
      if (stopper.signal.aborted) return;
      console.error("Video:", error);
      sendBack({ type: "VIDEO_FAILED" });
    },
  );

  return () => stopper.abort();
});
