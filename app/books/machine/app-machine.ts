import { assign, sendTo, setup, spawnChild, stopChild, type ActorRefFrom } from "xstate";
import {
  addMovie,
  addNextClip,
  beingRead,
  changeBook,
  changeStyle,
  drawingsIn,
  finish,
  forgetInfo,
  forgetWords,
  keepNextClip,
  moveToFront,
  newBook,
  readAgain,
  removeBook,
  say,
  type Book,
} from "@/books/book";
import { colourOf } from "@/books/clip-films";
import { pictureOf } from "@/books/pictures";
import type { Film } from "@/engine";
import { putTurn, wordsOf, type Turns } from "@/voice/turns";
import {
  bookFinder,
  filmOpener,
  microphone,
  player,
  roomOpener,
  shareOpener,
  shelfLoader,
  videoSaver,
  type LookUpNews,
  type MicrophoneEvent,
  type OpenedFilm,
  type Showing,
} from "./actors";
import { dayMachine, type DayEvent, type DayNews } from "./day-machine";

// The whole app in one place: which screen we are on, and what can happen there.
// Screens only send events, like "RECORD". This file decides what comes next.

const longestTalk = 60_000;
const warnBeforeEnd = 10_000;
const longestCleanUp = 10_000;

type Context = {
  books: Book[];
  /** The book that is open. */
  bookId: string | null;
  /** The book in the middle of the home screen. */
  frontId: string | null;
  /** Every book has a small machine for the clip of today. */
  days: Record<string, ActorRefFrom<typeof dayMachine>>;
  cameFrom: "home" | "library";
  turns: Turns;
  note: string;
  /** The film that moves behind the page of a book. */
  room: Film | null;
  showing: Showing;
  /** Where we go after the film. */
  watchFrom: "book" | "clips";
  opened: OpenedFilm | null;
  filmToShare: Film | null;
  percent: number;
};

export type AppEvent =
  | MicrophoneEvent
  | DayNews
  | LookUpNews
  | { type: "TURN"; by: 1 | -1 }
  | { type: "TURN_TO"; bookId: string }
  | { type: "OPEN_BOOK"; bookId: string }
  | { type: "ADD_BOOK"; title: string; author: string }
  | { type: "SEND_WORDS"; words: string }
  | { type: "WATCH_CLIP"; index: number }
  | { type: "SHARE_CLIP"; index: number }
  | { type: "VIDEO_PROGRESS"; percent: number }
  | {
      type:
        | "BACK"
        | "BACK_HOME"
        | "SEE_ALL"
        | "ADD"
        | "RECORD"
        | "TALK"
        | "TYPE"
        | "DONE_TALKING"
        | "TRY_AGAIN"
        | "START_OVER"
        | "CHANGE_STYLE"
        | "NOT_THIS_ONE"
        | "SEE_CLIPS"
        | "SEE_DEMOS"
        | "WATCH_TODAY"
        | "MAKE_MOVIE"
        | "WATCH_MOVIE"
        | "SHARE_POSTER"
        | "FINISH"
        | "READ_AGAIN"
        | "REMOVE_BOOK"
        | "CLOSE"
        | "FILM_OVER"
        | "SAVE_VIDEO"
        | "VIDEO_SAVED"
        | "VIDEO_FAILED";
    };

export const finderOf = (bookId: string) => `finder of ${bookId}`;

export const openBook = ({ books, bookId }: Context) => books.find((book) => book.id === bookId)!;

// The clip joins the book, and the next day starts.
const watchToday = [
  { type: "keepToday" },
  { type: "tellDay", params: { type: "WATCHED" } },
] as const;

// The talking is over, so they can check their words. The connection can also break, but the words
// we heard are still good.
const endOfTalk = [
  {
    guard: "heardNothing",
    target: "#app.today.quiet",
    actions: {
      type: "write",
      params: "I didn’t catch any words. Try again, or type instead.",
    },
  },
  { target: "#app.today.typing", actions: { type: "keepTurns" } },
] as const;

export const appMachine = setup({
  types: { context: {} as Context, events: {} as AppEvent },
  actors: {
    shelfLoader,
    microphone,
    day: dayMachine,
    roomOpener,
    filmOpener,
    shareOpener,
    player,
    videoSaver,
    bookFinder,
  },
  guards: {
    cameFromLibrary: ({ context }) => context.cameFrom === "library",
    cameFromClips: ({ context }) => context.watchFrom === "clips",
    isOpened: ({ context }) => context.opened !== null,
    heardNothing: ({ context }) => !wordsOf(context.turns),
    heardWords: ({ context }) => wordsOf(context.turns).length > 0,
    hasWords: (_, { words }: { words: string }) => words.trim().length > 0,
  },
  actions: {
    changeOpenBook: assign({
      books: ({ context }, change: (book: Book) => Book) =>
        changeBook(context.books, context.bookId!, change),
    }),
    sayToday: assign({
      books: ({ context }, words: string) =>
        changeBook(context.books, context.bookId!, (book) => say(book, words)),
    }),
    keepTurns: assign({
      books: ({ context }) =>
        changeBook(context.books, context.bookId!, (book) => say(book, wordsOf(context.turns))),
    }),
    moveOpenBookToFront: assign({
      books: ({ context }) => moveToFront(context.books, context.bookId!),
    }),
    write: assign({ note: (_, note: string) => note }),
    forgetTurns: assign({ turns: [], note: "" }),
    forgetFilm: assign({ opened: null, percent: 0 }),
    stopListening: sendTo("microphone", { type: "STOP" }),

    turn: assign({
      frontId: ({ context }, by: number) => {
        const books = beingRead(context.books);
        const at = books.findIndex((book) => book.id === context.frontId);
        return books.at((at + by) % books.length)?.id ?? null;
      },
    }),
    // The front book can be finished, or not be there yet. Then the first one takes its place.
    fixFront: assign({
      frontId: ({ context }) => {
        const books = beingRead(context.books);
        const front = books.find((book) => book.id === context.frontId) ?? books[0];
        return front?.id ?? null;
      },
    }),

    startDays: assign({
      days: ({ context, spawn }) =>
        Object.fromEntries(
          context.books.map((book) => [
            book.id,
            context.days[book.id] ?? spawn("day", { input: { bookId: book.id, saved: book.next } }),
          ]),
        ),
    }),
    findBook: spawnChild("bookFinder", {
      id: ({ context }) => finderOf(context.bookId!),
      input: ({ context }) => openBook(context),
    }),

    tellDay: sendTo(
      ({ context }) => context.days[context.bookId!],
      (_, event: DayEvent) => event,
    ),
    makeClip: sendTo(
      ({ context }) => context.days[context.bookId!],
      ({ context }): DayEvent => {
        const { next, style, info, clips } = openBook(context);
        const drawings = drawingsIn(context.books);
        return { type: "MAKE", words: next!.words, style, info, earlier: clips, drawings };
      },
    ),

    keepToday: assign(({ context }) => {
      const book = openBook(context);
      const picture = pictureOf(book.next?.clip?.picture);
      const colour = picture ? colourOf(picture) : book.colour;
      return {
        books: changeBook(context.books, book.id, (it) => keepNextClip(it, colour)),
        showing: { kind: "clip" as const, index: book.clips.length },
      };
    }),
  },
}).createMachine({
  id: "app",
  context: {
    books: [],
    bookId: null,
    frontId: null,
    days: {},
    cameFrom: "home",
    turns: [],
    note: "",
    room: null,
    showing: { kind: "movie" },
    watchFrom: "book",
    opened: null,
    filmToShare: null,
    percent: 0,
  },
  initial: "loading",

  // A clip can get ready on any screen.
  on: {
    CLIP_MADE: {
      actions: assign({
        books: ({ context, event }) =>
          changeBook(context.books, event.bookId, (book) => addNextClip(book, event.clip)),
      }),
    },
    STYLE_CHOSEN: {
      actions: assign({
        books: ({ context, event }) =>
          changeBook(context.books, event.bookId, (book) => ({ ...book, style: event.style })),
      }),
    },
    LOOKED_UP: {
      actions: assign({
        books: ({ context, event }) =>
          changeBook(context.books, event.bookId, (book) => ({ ...book, info: event.info })),
      }),
    },
  },

  states: {
    loading: {
      invoke: {
        src: "shelfLoader",
        onDone: {
          target: "home",
          actions: [assign({ books: ({ event }) => event.output }), "startDays"],
        },
        onError: {
          target: "shelfStuck",
          actions: ({ event }) => console.error("Shelf:", event.error),
        },
      },
    },

    // Nothing gets saved here. An empty shelf would delete the books that are still there.
    shelfStuck: { on: { TRY_AGAIN: "loading" } },

    home: {
      entry: "fixFront",
      on: {
        TURN: { actions: { type: "turn", params: ({ event }) => event.by } },
        TURN_TO: { actions: assign({ frontId: ({ event }) => event.bookId }) },
        OPEN_BOOK: {
          target: "book",
          actions: assign({ bookId: ({ event }) => event.bookId, cameFrom: "home" }),
        },
        SEE_ALL: "library",
        ADD: "adding",
      },
    },

    library: {
      on: {
        OPEN_BOOK: {
          target: "book",
          actions: assign({ bookId: ({ event }) => event.bookId, cameFrom: "library" }),
        },
        BACK: "home",
      },
    },

    adding: {
      on: {
        ADD_BOOK: {
          target: "book",
          actions: [
            assign(({ context, event }) => {
              const book = newBook(event.title, event.author);
              return {
                books: [book, ...context.books],
                bookId: book.id,
                frontId: book.id,
                cameFrom: "home" as const,
              };
            }),
            "startDays",
            "findBook",
          ],
        },
        BACK: "home",
      },
    },

    book: {
      entry: assign({
        room: null,
        watchFrom: "book",
        // Next time, the home screen starts with this book.
        frontId: ({ context }) => context.bookId,
      }),
      invoke: {
        src: "roomOpener",
        input: ({ context }) => ({ book: openBook(context) }),
        onDone: { actions: assign({ room: ({ event }) => event.output }) },
        // The page also works without a film behind it.
        onError: { actions: ({ event }) => console.error("Room:", event.error) },
      },
      on: {
        BACK: [{ guard: "cameFromLibrary", target: "library" }, { target: "home" }],
        RECORD: "today",
        SEE_CLIPS: "clips",
        NOT_THIS_ONE: { actions: { type: "changeOpenBook", params: () => forgetInfo } },
        WATCH_TODAY: { target: "watching", actions: watchToday },
        MAKE_MOVIE: "movie",
        WATCH_MOVIE: { target: "watching", actions: assign({ showing: { kind: "movie" } }) },
        SHARE_POSTER: { target: "sharing", actions: assign({ showing: { kind: "movie" } }) },
        REMOVE_BOOK: {
          target: "home",
          actions: [
            stopChild(({ context }) => context.days[context.bookId!]),
            assign({
              books: ({ context }) => removeBook(context.books, context.bookId!),
              bookId: null,
            }),
            "startDays",
          ],
        },
        // A finished book gets its poster.
        FINISH: {
          target: "sharing",
          actions: [
            { type: "changeOpenBook", params: () => finish },
            "moveOpenBookToFront",
            assign({ showing: { kind: "movie" } }),
          ],
        },
        READ_AGAIN: {
          actions: [{ type: "changeOpenBook", params: () => readAgain }, "moveOpenBookToFront"],
        },
      },
    },

    // The orb. They say what happened today, and see how the clip is going.
    today: {
      entry: "forgetTurns",
      initial: "quiet",
      on: { BACK: "book" },
      states: {
        quiet: {
          on: {
            TALK: "talking",
            TYPE: "typing",
            CHANGE_STYLE: {
              actions: { type: "changeOpenBook", params: () => changeStyle },
            },
            TRY_AGAIN: { actions: "makeClip" },
            START_OVER: {
              actions: [
                { type: "changeOpenBook", params: () => forgetWords },
                { type: "tellDay", params: { type: "START_OVER" } },
              ],
            },
            WATCH_TODAY: { target: "#app.watching", actions: watchToday },
            SEE_DEMOS: "#app.demos",
            BACK_HOME: "#app.home",
          },
        },

        typing: {
          on: {
            TALK: "talking",
            SEND_WORDS: {
              guard: { type: "hasWords", params: ({ event }) => event },
              target: "quiet",
              actions: [{ type: "sayToday", params: ({ event }) => event.words }, "makeClip"],
            },
          },
        },

        talking: {
          entry: "forgetTurns",
          initial: "opening",
          invoke: { src: "microphone", id: "microphone" },
          on: {
            HEARD: [
              {
                guard: ({ event }) => event.message.kind === "text",
                actions: assign({
                  turns: ({ context, event }) =>
                    event.message.kind === "text"
                      ? putTurn(context.turns, event.message)
                      : context.turns,
                }),
              },
              ...endOfTalk,
            ],
            MICROPHONE_FAILED: {
              target: "quiet",
              actions: { type: "write", params: ({ event }) => event.problem },
            },
          },
          states: {
            opening: { on: { MICROPHONE_ON: "listening" } },
            listening: {
              after: { [longestTalk - warnBeforeEnd]: "almostOver" },
              on: { DONE_TALKING: "finishing" },
            },
            almostOver: {
              after: { [warnBeforeEnd]: "finishing" },
              on: { DONE_TALKING: "finishing" },
            },
            // Sarvam cleans up the last words, and then says that it is done.
            // If it stays silent, or they go back, we keep the words that we have.
            finishing: {
              entry: "stopListening",
              after: { [longestCleanUp]: endOfTalk },
              on: { BACK: { guard: "heardWords", target: "#app.book", actions: "keepTurns" } },
            },
          },
        },
      },
    },

    // Other films, to watch while their own film is being made.
    demos: {
      on: {
        WATCH_TODAY: { target: "watching", actions: watchToday },
        TRY_AGAIN: { actions: "makeClip" },
        BACK: "today",
      },
    },

    clips: {
      entry: assign({ watchFrom: "clips" }),
      on: {
        WATCH_CLIP: {
          target: "watching",
          actions: assign({ showing: ({ event }) => ({ kind: "clip", index: event.index }) }),
        },
        SHARE_CLIP: {
          target: "sharing",
          actions: assign({ showing: ({ event }) => ({ kind: "clip", index: event.index }) }),
        },
        BACK: "book",
      },
    },

    // Opens the films of all days and joins them.
    movie: {
      entry: assign({ showing: { kind: "movie" } }),
      initial: "making",
      on: { BACK: { target: "book", actions: "forgetFilm" } },
      states: {
        making: {
          invoke: {
            src: "filmOpener",
            input: ({ context }) => ({ book: openBook(context), showing: context.showing }),
            onDone: {
              target: "ready",
              actions: [
                assign({ opened: ({ event }) => event.output }),
                { type: "changeOpenBook", params: () => addMovie },
              ],
            },
            onError: "stuck",
          },
          on: { BACK_HOME: "#app.home" },
        },
        ready: { on: { WATCH_MOVIE: "#app.watching" } },
        stuck: { on: { MAKE_MOVIE: "making" } },
      },
    },

    watching: {
      initial: "opening",
      exit: "forgetFilm",
      on: {
        CLOSE: [{ guard: "cameFromClips", target: "clips" }, { target: "book" }],
        BACK: [{ guard: "cameFromClips", target: "clips" }, { target: "book" }],
      },
      states: {
        opening: {
          // The movie page has already opened the movie.
          always: { guard: "isOpened", target: "playing" },
          invoke: {
            src: "filmOpener",
            input: ({ context }) => ({ book: openBook(context), showing: context.showing }),
            onDone: { target: "playing", actions: assign({ opened: ({ event }) => event.output }) },
            onError: "broken",
          },
        },
        playing: {
          invoke: {
            src: "player",
            input: ({ context }) => context.opened!,
            onError: "broken",
          },
          on: {
            FILM_OVER: "#app.sharing",
            SAVE_VIDEO: "saving",
          },
        },
        // Saving paints on the same canvas, so the film can't play at the same time.
        saving: {
          entry: assign({ percent: 0 }),
          invoke: { src: "videoSaver", input: ({ context }) => ({ film: context.opened!.film }) },
          on: {
            VIDEO_PROGRESS: { actions: assign({ percent: ({ event }) => event.percent }) },
            VIDEO_SAVED: "playing",
            VIDEO_FAILED: "broken",
          },
        },
        broken: {},
      },
    },

    // They can send a picture of a film to somebody. It comes up after a film, or when they ask.
    sharing: {
      entry: assign({ filmToShare: null }),
      invoke: {
        src: "shareOpener",
        input: ({ context }) => ({ book: openBook(context), showing: context.showing }),
        onDone: { actions: assign({ filmToShare: ({ event }) => event.output }) },
        onError: {
          target: "book",
          actions: ({ event }) => console.error("Share:", event.error),
        },
      },
      on: { BACK: [{ guard: "cameFromClips", target: "clips" }, { target: "book" }] },
    },
  },
});
