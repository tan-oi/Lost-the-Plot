import type { SnapshotFrom } from "xstate";
import { coverOf, type Book } from "@/books/book";
import { pictureOf } from "@/books/pictures";
import type { Film } from "@/engine";
import { openBook, type appMachine } from "../machine/app-machine";
import type { Picture } from "./pixels";

// What the canvas has to show. This is the only thing the canvas knows about our app.

/** still: waits. listening: follows the voice. telling: says their words back. */
export type OrbMood = "still" | "listening" | "telling";

export type Scene =
  | { name: "nothing" }
  | { name: "book"; book: Book; picture: Picture | null; film: Film | null }
  | { name: "orb"; mood: OrbMood }
  | { name: "film"; picture: Picture | null; film: Film | null };

/** `isProcessing`: the clip of the open book is being made. */
export function sceneOf(state: SnapshotFrom<typeof appMachine>, isProcessing: boolean): Scene {
  const { context } = state;
  if (!context.bookId) return { name: "nothing" };
  const book = openBook(context);
  const picture = pictureOf(coverOf(book));

  if (state.matches("book")) return { name: "book", book, picture, film: context.room };
  if (state.matches({ today: "typing" })) return { name: "nothing" };
  if (state.matches("today")) return { name: "orb", mood: moodOf(state, isProcessing) };
  if (state.matches("movie")) {
    const mood = state.matches({ movie: "making" }) ? "telling" : "still";
    return { name: "orb", mood };
  }
  if (state.matches("watching")) {
    const { showing, opened } = context;
    const clip = showing.kind === "clip" ? book.clips[showing.index] : book.clips[0];
    return { name: "film", picture: pictureOf(clip?.picture), film: opened?.film ?? null };
  }
  return { name: "nothing" };
}

function moodOf(state: SnapshotFrom<typeof appMachine>, isProcessing: boolean): OrbMood {
  if (state.matches({ today: "talking" })) return "listening";
  return isProcessing ? "telling" : "still";
}
