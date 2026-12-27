import { beingRead, dayOf, finished, type Book } from "@/books/book";
import { bookLine, inWords } from "@/books/texts";
import { touch } from "../ink/places";
import { App, useStatus } from "../machine/app-context";
import { Cover } from "../parts/book-3d";
import { BackButton } from "../parts/buttons";
import { Screen } from "../parts/screen";
import { Spine } from "../parts/spine";

const heading = "mt-7 text-xl font-medium tracking-[-0.02em]";

/** Every book. Covers face out while you read them, spines when you're done. */
export function Library() {
  const app = App.useActorRef();
  const books = App.useSelector(({ context }) => context.books);
  const [reading, done] = [beingRead(books), finished(books)];
  const open = (book: Book) => app.send({ type: "OPEN_BOOK", bookId: book.id });

  return (
    <Screen
      name="All your books"
      className="overflow-x-hidden overflow-y-auto px-edge pt-[calc(max(20px,env(safe-area-inset-top))+64px)] pb-12.5"
    >
      <BackButton onClick={() => app.send({ type: "BACK" })} />
      <div className="mx-auto max-w-295">
        <h1 className="text-[clamp(30px,3.6vw,52px)] leading-[1.12] tracking-[-0.035em]">
          {inWords(books.length)} {books.length === 1 ? "book" : "books"}
        </h1>
        {reading.length > 0 && (
          <>
            <h2 className={heading}>Reading {inWords(reading.length).toLowerCase()}</h2>
            <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-5.5">
              {reading.map((book) => (
                <FrontCover key={book.id} book={book} onOpen={() => open(book)} />
              ))}
            </div>
          </>
        )}
        {done.length > 0 && (
          <>
            <h2 className={heading}>Finished {inWords(done.length).toLowerCase()}</h2>
            <div className="mt-4 flex flex-wrap items-end gap-x-[5px] gap-y-6.5">
              {done.map((book) => (
                <Spine key={book.id} book={book} isWhole onOpen={() => open(book)} />
              ))}
            </div>
          </>
        )}
      </div>
    </Screen>
  );
}

function FrontCover({ book, onOpen }: { book: Book; onOpen: () => void }) {
  const status = useStatus(book);
  return (
    <button
      aria-label={`${book.title}, day ${dayOf(book)}`}
      onClick={(event) => {
        touch(event.currentTarget);
        onOpen();
      }}
      className="group w-[clamp(100px,calc((100vw-2*var(--spacing-edge)-32px)/3),150px)] cursor-pointer text-left leading-[1.3] focus-visible:outline-2 focus-visible:outline-offset-3"
    >
      <Cover
        book={book}
        className="mb-2 aspect-168/248 w-full rounded-[3px_7px_7px_3px] transition-transform duration-450 ease-settle group-hover:-translate-y-1.5 motion-reduce:transition-none"
      />
      <b className="block text-[17px] font-medium">Day {dayOf(book)}</b>
      {status !== "asking" && <span className="text-sm text-soft">{bookLine(book, status)}</span>}
    </button>
  );
}
