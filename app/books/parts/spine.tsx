import type { CSSProperties } from "react";
import { dayOf, type Book } from "@/books/book";
import { shortTitle } from "@/books/texts";
import { scatter } from "../ink/math";
import { paintSpinePicture } from "../ink/paint-cover";
import { touch } from "../ink/places";

type Props = { book: Book; onOpen: () => void; isWhole?: boolean };

// Thin and thick books, tall and short ones. The same title always gives the same size.
const thickness = (book: Book) => book.title.length % 4;
const shortness = (book: Book) => scatter(book.title.length * 3.7);

/**
 * The back of a book. At the bottom of the home screen the spines are cut off
 * by the edge. With `isWhole` they stand free.
 */
export function Spine({ book, onOpen, isWhole = false }: Props) {
  const shape = isWhole
    ? "h-[calc(206px-var(--short)*28px)] rounded-[3px_5px_5px_3px] wide:h-[calc(250px-var(--short)*35px)]"
    : "mt-[calc(var(--short)*16px)] h-[230px] rounded-[3px_5px_0_0]";
  return (
    <button
      aria-label={`${book.title}, ${book.isFinished ? "finished" : `day ${dayOf(book)}`}`}
      onClick={(event) => {
        touch(event.currentTarget);
        onOpen();
      }}
      style={
        {
          "--thick": thickness(book),
          "--short": shortness(book),
          background: book.colour,
        } as CSSProperties
      }
      className={`flex w-[calc(38px+var(--thick)*4px)] flex-none cursor-pointer flex-col overflow-hidden text-white transition-transform duration-450 ease-settle hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink motion-reduce:transition-none wide:w-[calc(54px+var(--thick)*6px)] ${shape}`}
    >
      <b
        className={`flex min-h-0 w-full items-center overflow-hidden pt-2.5 text-sm leading-none font-semibold tracking-[-0.02em] whitespace-nowrap [writing-mode:vertical-rl] ${isWhole ? "flex-1" : "h-[108px]"}`}
      >
        <span className="overflow-hidden text-ellipsis">{shortTitle(book.title)}</span>
      </b>
      <canvas
        ref={(canvas) => {
          if (canvas) paintSpinePicture(canvas, book);
        }}
        width={150}
        height={150}
        aria-hidden
        className="aspect-square w-full flex-none"
      />
    </button>
  );
}
