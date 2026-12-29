import { dayOf } from "@/books/book";
import { FilmTable, NextFilm, QuietDot } from "@/app/demo/film-table";
import { TalkingDot } from "@/app/landing/parts/talking-dot";
import { touch } from "../ink/places";
import { App, useHasConnectionBroken, useOpenBook, useStatus } from "../machine/app-context";
import { BackButton, Pill } from "../parts/buttons";

/** Films for the wait. It is a screen of the app, because a new page would stop their own film. */
export function Demos() {
  const app = App.useActorRef();
  return (
    <FilmTable
      title="While you wait"
      back={<BackButton onFilm onClick={() => app.send({ type: "BACK" })} />}
      next={<YourFilm />}
    />
  );
}

const lines = {
  asking: "",
  processing: "We’re drawing it now",
  ready: "It’s ready",
  failed: "It didn’t work this time",
};

/** Their own film. It tells them when they can stop waiting. */
function YourFilm() {
  const app = App.useActorRef();
  const book = useOpenBook();
  const status = useStatus(book);
  const hasConnectionBroken = useHasConnectionBroken(book);
  const line = status === "failed" && hasConnectionBroken ? "Your internet broke" : lines[status];

  return (
    <>
      {status === "processing" ? (
        <span className="h-14 w-20 shrink-0 wide:h-24 wide:w-36">
          <TalkingDot />
        </span>
      ) : (
        <QuietDot />
      )}
      <NextFilm title={`${book.title}, day ${dayOf(book)}`}>{line}</NextFilm>
      {status === "ready" && (
        <Pill
          size="small"
          onClick={(event) => {
            touch(event.currentTarget);
            app.send({ type: "WATCH_TODAY" });
          }}
        >
          Watch it
        </Pill>
      )}
      {status === "failed" && (
        <Pill size="small" onClick={() => app.send({ type: "TRY_AGAIN" })}>
          Try again
        </Pill>
      )}
    </>
  );
}
