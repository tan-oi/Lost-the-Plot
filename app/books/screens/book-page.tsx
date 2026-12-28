import type { Book } from "@/books/book";
import { clipsLabel, foundLine, historyLine, recordLabel, type Status } from "@/books/texts";
import { bookCoverPlace, bookPlace, bookStagePlace } from "../ink/places";
import { App, useIsFinding, useOpenBook, useStatus } from "../machine/app-context";
import type { AppEvent } from "../machine/app-machine";
import { StandingBook } from "../parts/book-3d";
import { BackButton, LinkButton, Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";

/** One book. Its last film fills the screen, and the book stands in it. */
export function BookPage() {
  const app = App.useActorRef();
  const book = useOpenBook();
  const status = useStatus(book);
  const isFinding = useIsFinding(book);
  const count = book.clips.length;
  const onFilm = count > 0;
  const main = mainAction(book, status);
  // Only day one uses what we found.
  const isNew = count === 0 && status === "asking";

  return (
    <Screen
      name={book.title}
      className={`grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto_auto] px-edge pt-[max(20px,env(safe-area-inset-top))] pb-[max(18px,env(safe-area-inset-bottom))] ${onFilm ? "text-white" : ""}`}
    >
      <BackButton onFilm={onFilm} onClick={() => app.send({ type: "BACK" })} />

      <div ref={bookStagePlace} className="mt-14 [container-type:size]">
        <div className="relative h-full [--u:min(calc(90cqh/248),calc(56cqw/168),1.7px)]">
          <StandingBook book={book} bookRef={bookPlace} coverRef={bookCoverPlace} />
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-[clamp(27px,3.4vw,46px)] leading-[1.12] tracking-[-0.035em] text-balance wide:pt-3">
          {book.title}
        </h1>
        <p role="status" className={`mt-1.5 ${onFilm ? "" : "text-soft"}`}>
          {historyLine(book, status)}
        </p>
        {isNew && (
          <p role="status" className="leading-11 text-soft">
            {isFinding && "Finding your book…"}
            {book.info?.status === "found" && (
              <>
                {foundLine(book.info)}
                <LinkButton onClick={() => app.send({ type: "NOT_THIS_ONE" })}>
                  not this one
                </LinkButton>
              </>
            )}
          </p>
        )}
      </div>

      <div className="m-auto grid w-full max-w-85 justify-items-center gap-2 pt-5 wide:max-w-130 [@media(max-height:680px)]:pt-3">
        <div className="grid w-full gap-2 wide:flex wide:gap-2.5 wide:*:flex-1">
          <Pill look={onFilm ? "mainOnFilm" : "main"} onClick={() => app.send(main.event)}>
            {main.label}
          </Pill>
          {count > 0 && (
            <Pill
              look={onFilm ? "secondOnFilm" : "second"}
              onClick={() => app.send({ type: "SEE_CLIPS" })}
            >
              {clipsLabel(count)}
            </Pill>
          )}
        </div>
        {status === "asking" && count > 0 && (
          <div>
            {book.isFinished && (
              <LinkButton onFilm={onFilm} onClick={() => app.send({ type: "SHARE_POSTER" })}>
                Share the poster
              </LinkButton>
            )}
            <LinkButton
              onFilm={onFilm}
              onClick={() => app.send({ type: book.isFinished ? "READ_AGAIN" : "FINISH" })}
            >
              {book.isFinished ? "I’m reading it again" : "I finished this book"}
            </LinkButton>
          </div>
        )}
        {status === "asking" && book.isSample && (
          <LinkButton onFilm={onFilm} onClick={() => app.send({ type: "REMOVE_BOOK" })}>
            Remove this sample
          </LinkButton>
        )}
      </div>
    </Screen>
  );
}

function mainAction(book: Book, status: Status): { label: string; event: AppEvent } {
  if (book.isFinished && status === "asking") {
    return book.hasMovie
      ? { label: "Watch the movie", event: { type: "WATCH_MOVIE" } }
      : { label: "Make the movie", event: { type: "MAKE_MOVIE" } };
  }
  const label = recordLabel(book, status);
  if (status === "ready") return { label, event: { type: "WATCH_TODAY" } };
  return { label, event: { type: "RECORD" } };
}
