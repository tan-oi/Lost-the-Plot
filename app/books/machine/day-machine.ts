import { assign, sendParent, setup, type SnapshotFrom } from "xstate";
import type { Clip, NextDay } from "@/books/book";
import type { ClipOrder } from "@/books/clip-films";
import type { DrawingNews } from "@/books/draw-things";
import { clipMaker } from "./actors";

// Today's clip of one book. Every book has its own machine, and it keeps going on every screen.
// It only knows how the clip is going. The words and the clip are in the book, because we save those.

type Input = { bookId: string; saved: NextDay | null };
type Context = Input & { drawing: DrawingNews };

const noDrawings: DrawingNews = { ready: {}, waiting: [] };

export type DayEvent =
  | ({ type: "MAKE" } & Omit<ClipOrder, "onDrawing">)
  /** A drawing for the film started, or is ready. */
  | { type: "DRAWING"; news: DrawingNews }
  /** Forget the words, and ask again. */
  | { type: "START_OVER" }
  /** They watched the clip, so the next day starts. */
  | { type: "WATCHED" };

/** What the day tells the app. */
export type DayNews = { type: "CLIP_MADE"; bookId: string; clip: Clip };

export const dayMachine = setup({
  types: { context: {} as Context, input: {} as Input, events: {} as DayEvent },
  actors: { clipMaker },
  guards: {
    hasClip: ({ context }) => Boolean(context.saved?.clip),
    hasWords: ({ context }) => context.saved !== null,
  },
}).createMachine({
  context: ({ input }) => ({ ...input, drawing: noDrawings }),
  initial: "opening",
  states: {
    // After a refresh, the saved book tells us where we were.
    opening: {
      always: [
        { guard: "hasClip", target: "ready" },
        { guard: "hasWords", target: "failed" },
        { target: "asking" },
      ],
    },

    asking: { on: { MAKE: "processing" } },

    // There is no MAKE here. So a second click can't start a second film.
    processing: {
      entry: assign({ drawing: noDrawings }),
      on: {
        DRAWING: { actions: assign({ drawing: ({ event }) => event.news }) },
      },
      invoke: {
        src: "clipMaker",
        input: ({ event, self }) => ({
          ...(event as Extract<DayEvent, { type: "MAKE" }>),
          onDrawing: (news: DrawingNews) => self.send({ type: "DRAWING", news }),
        }),
        onDone: {
          target: "ready",
          actions: sendParent(({ context, event }): DayNews => ({
            type: "CLIP_MADE",
            bookId: context.bookId,
            clip: event.output,
          })),
        },
        onError: {
          target: "failed",
          actions: ({ event }) => console.error("Clip:", event.error),
        },
      },
    },

    failed: { on: { MAKE: "processing", START_OVER: "asking" } },

    ready: { on: { WATCHED: "asking" } },
  },
});

export type DayStatus = Exclude<SnapshotFrom<typeof dayMachine>["value"], "opening">;

export const statusOf = (day: SnapshotFrom<typeof dayMachine>) => day.value as DayStatus;
