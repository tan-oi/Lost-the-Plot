"use client";

import { useEffect } from "react";
import { saveBooks } from "@/books/storage";
import { Ink } from "./ink/ink";
import { isSampleShelf } from "./machine/actors";
import { App, isMakingClip } from "./machine/app-context";
import { AddBook } from "./screens/add-book";
import { BookPage } from "./screens/book-page";
import { Clips } from "./screens/clips";
import { Demos } from "./screens/demos";
import { Home } from "./screens/home";
import { Library } from "./screens/library";
import { MoviePage } from "./screens/movie-page";
import { Today } from "./screens/today";
import { Share } from "./screens/share";
import { ShelfStuck } from "./screens/shelf-stuck";
import { Watch } from "./screens/watch";

export function LostThePlot() {
  return (
    <App.Provider>
      <main className="fixed inset-0 isolate overflow-hidden overscroll-none bg-paper select-none [-webkit-tap-highlight-color:transparent]">
        <CurrentScreen />
        <Ink />
      </main>
      <KeepBooks />
      <WarnBeforeLeaving />
      <Keys />
    </App.Provider>
  );
}

const screens = {
  loading: () => null,
  shelfStuck: ShelfStuck,
  home: Home,
  library: Library,
  adding: AddBook,
  book: BookPage,
  today: Today,
  demos: Demos,
  clips: Clips,
  movie: MoviePage,
  watching: Watch,
  sharing: Share,
};
type ScreenName = keyof typeof screens;

function CurrentScreen() {
  const name = App.useSelector(({ value }) =>
    typeof value === "string" ? value : Object.keys(value)[0],
  );
  const CurrentOne = screens[name as ScreenName];
  return <CurrentOne />;
}

/** Saves the books in this browser each time they change. */
function KeepBooks() {
  const books = App.useSelector(({ context }) => context.books);
  const isOpen = App.useSelector(
    (state) => !state.matches("loading") && !state.matches("shelfStuck"),
  );

  useEffect(() => {
    if (isOpen && !isSampleShelf()) void saveBooks(books);
  }, [books, isOpen]);
  return null;
}

/** A refresh loses every clip that is being made. So the browser asks first. */
function WarnBeforeLeaving() {
  const app = App.useActorRef();

  useEffect(() => {
    function ask(event: BeforeUnloadEvent) {
      if (isMakingClip(app.getSnapshot())) event.preventDefault();
    }
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [app]);
  return null;
}

/** Escape goes back, and the arrows turn to the next book. */
function Keys() {
  const app = App.useActorRef();

  useEffect(() => {
    function press({ key }: KeyboardEvent) {
      // A demo film is open over the page. Escape only closes that film.
      if (document.querySelector("dialog[open]")) return;
      if (key === "Escape") app.send({ type: "BACK" });
      if (key === "ArrowLeft") app.send({ type: "TURN", by: -1 });
      if (key === "ArrowRight") app.send({ type: "TURN", by: 1 });
    }
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [app]);
  return null;
}
