import type { CSSProperties } from "react";
import { beingRead, dayOf, finished, type Book } from "@/books/book";
import { bookLine, greeting, onTheGo, seeAllLabel } from "@/books/texts";
import { elementOf, frontBookPlace, touch } from "../ink/places";
import { App, useStatus } from "../machine/app-context";
import { Book3D } from "../parts/book-3d";
import { Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";
import { Spine } from "../parts/spine";
import { useSwipe } from "../parts/use-swipe";

export function Home() {
  const app = App.useActorRef();
  const books = App.useSelector(({ context }) => context.books);
  const frontId = App.useSelector(({ context }) => context.frontId);
  const front = books.find((book) => book.id === frontId);

  return (
    <Screen
      name="Your books"
      className="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto_auto_auto] overflow-hidden pt-[max(22px,env(safe-area-inset-top))]"
    >
      <header className="grid grid-cols-[1fr_auto] items-center px-edge text-[clamp(27px,3vw,42px)] leading-[1.12] tracking-[-0.035em]">
        <h1>{greeting(new Date().getHours())}</h1>
        <Pill
          look="second"
          size="small"
          className="text-base tracking-normal"
          onClick={() => app.send({ type: "ADD" })}
        >
          Add a book
        </Pill>
        <p className="col-span-full text-soft">{onTheGo(books)}</p>
      </header>

      <Desk books={beingRead(books)} front={front} />
      {front ? <FrontBook book={front} /> : <EmptyDesk />}
      {books.length > 0 && <Shelf books={books} />}
    </Screen>
  );
}

// Sizes of the desk. "cqh" is one percent of the height of the desk, "--u" makes the books.
const deskSizes =
  "[--big:min(35vw,42cqh)] [--gap:min(calc(225*var(--u)),calc(92*var(--u)+36vw))] [--top:calc(100cqh-130*var(--u))] [--u:min(calc((100cqh-var(--big)*0.84)/262),calc(52vw/168))] wide:[--big:min(17.5vw,72cqh,330px)] wide:[--gap:47.5vw] wide:[--u:min(calc(100cqh/274),calc(20vw/168),1.8px)]";

/** The books stand in a row. The one in front is the one you'd open. */
function Desk({ books, front }: { books: Book[]; front?: Book }) {
  const app = App.useActorRef();
  const swipe = useSwipe((by) => app.send({ type: "TURN", by }));
  const middle = books.findIndex((book) => book.id === front?.id);

  return (
    <div className="mt-1.5 cursor-grab touch-pan-y [container-type:size]" {...swipe}>
      <div className={`relative h-full ${deskSizes}`}>
        {front && <DayNumber key={front.id} day={dayOf(front)} />}
        {books.map((book, i) => (
          <Slot key={book.id} book={book} seat={seatOf(i - middle, books.length)} />
        ))}
      </div>
    </div>
  );
}

/** The row is a ring: after the last book comes the first one again. */
function seatOf(steps: number, count: number) {
  const seat = ((steps % count) + count) % count;
  return seat > count / 2 ? seat - count : seat;
}

function Slot({ book, seat }: { book: Book; seat: number }) {
  const app = App.useActorRef();
  const isFront = seat === 0;
  const away = Math.abs(seat);

  return (
    <div
      style={{ "--seat": seat, "--away": away, zIndex: 5 - away } as CSSProperties}
      className={`absolute top-(--top) left-1/2 size-0 [transform:translateX(calc(var(--seat)*var(--gap)))_translateY(calc(var(--away)*var(--u)*14))_rotate(calc(var(--seat)*8deg))_scale(var(--size))] transition-[transform,opacity,visibility] duration-700 ease-settle motion-reduce:transition-none ${isFront ? "[--size:1]" : "[--size:0.7]"} ${away > 1 ? "invisible opacity-0" : ""}`}
    >
      <div ref={isFront ? frontBookPlace : undefined} className="size-0">
        <Book3D
          book={book}
          aria-label={`${book.title}, day ${dayOf(book)}`}
          onClick={(event) => {
            touch(event.currentTarget);
            app.send({ type: isFront ? "OPEN_BOOK" : "TURN_TO", bookId: book.id });
          }}
        />
      </div>
    </div>
  );
}

/** A giant "Day 4", with the book standing in the middle of it. */
function DayNumber({ day }: { day: number }) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-[-0.02em] text-center text-(length:--big) leading-[0.86] font-medium tracking-[-0.075em] whitespace-nowrap wide:top-[calc(var(--top)-0.45em)] wide:grid wide:grid-cols-2 wide:*:px-[calc(84*var(--u)+0.17em)]"
    >
      <span className="wide:text-right">
        <DroppingLetters text="Day" />
      </span>
      <span className="ml-[0.24em] wide:ml-0 wide:text-left">
        <DroppingLetters text={String(day)} startAt={3} />
      </span>
    </div>
  );
}

function DroppingLetters({ text, startAt = 0 }: { text: string; startAt?: number }) {
  return [...text].map((letter, i) => (
    <span
      key={i}
      className="inline-block animate-drop motion-reduce:animate-none"
      style={{ animationDelay: `${(i + startAt) * 35}ms` }}
    >
      {letter}
    </span>
  ));
}

function FrontBook({ book }: { book: Book }) {
  const app = App.useActorRef();
  const status = useStatus(book);

  function open() {
    const standing = elementOf("frontBook")?.firstElementChild;
    if (standing) touch(standing);
    app.send({ type: "OPEN_BOOK", bookId: book.id });
  }

  return (
    <>
      <div aria-live="polite" className="px-edge pb-3 text-center">
        <h2 className="text-[19px] font-medium tracking-[-0.015em]">{book.title}</h2>
        <p className="text-soft">{bookLine(book, status)}</p>
      </div>
      <Pill className="mx-auto mb-3 w-[min(300px,78vw)]" onClick={open}>
        Open this book
      </Pill>
    </>
  );
}

function EmptyDesk() {
  const app = App.useActorRef();
  return (
    <div className="grid justify-items-center gap-4 px-edge pb-[12vh] text-center">
      <h2 className="text-[19px] font-medium tracking-[-0.015em]">Add the book you’re reading.</h2>
      <Pill className="w-[min(300px,78vw)]" onClick={() => app.send({ type: "ADD" })}>
        Add a book
      </Pill>
    </div>
  );
}

/** Every book, along the bottom of the screen. The ones they still read come first. */
function Shelf({ books }: { books: Book[] }) {
  const app = App.useActorRef();
  return (
    <div className="mt-[clamp(2px,1.4vh,14px)] h-[clamp(150px,21vh,184px)] overflow-hidden">
      <button
        className="mx-auto block h-11 cursor-pointer px-3.5 font-medium underline decoration-line underline-offset-4 focus-visible:outline-2"
        onClick={() => app.send({ type: "SEE_ALL" })}
      >
        {seeAllLabel(books)}
      </button>
      <div className="flex h-[calc(100%-44px)] gap-[5px] overflow-x-auto overflow-y-hidden px-edge pt-3.5 [scrollbar-width:none] before:m-auto after:m-auto">
        {[...beingRead(books), ...finished(books)].map((book) => (
          <Spine
            key={book.id}
            book={book}
            onOpen={() => app.send({ type: "OPEN_BOOK", bookId: book.id })}
          />
        ))}
      </div>
    </div>
  );
}
