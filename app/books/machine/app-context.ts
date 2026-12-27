"use client";

import { createActorContext, useSelector } from "@xstate/react";
import { openBook as findOpenBook, appMachine } from "./app-machine";
import type { Book } from "@/books/book";
import { statusOf } from "./day-machine";

// How the screens talk to the machine.
//   App.useActorRef()     send events: app.send({ type: "RECORD" })
//   App.useSelector(...)  read something, and draw again only when it changes

export const App = createActorContext(appMachine);

export const useOpenBook = () => App.useSelector(({ context }) => findOpenBook(context));

/** How today's clip of this book is going. */
export function useStatus(book: Book) {
  const day = App.useSelector(({ context }) => context.days[book.id]);
  return useSelector(day, statusOf);
}

/** The drawings for today's clip: which are ready, and which are still being made. */
export function useDrawing(book: Book) {
  const day = App.useSelector(({ context }) => context.days[book.id]);
  return useSelector(day, ({ context }) => context.drawing);
}

/** Is the clip of the open book being made? */
export function useIsProcessing() {
  const day = App.useSelector(({ context }) => context.days[context.bookId ?? ""]);
  return useSelector(day, (snapshot) => snapshot?.value === "processing");
}
