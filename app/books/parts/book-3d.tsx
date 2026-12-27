import type { ComponentProps, RefCallback } from "react";
import type { Book } from "@/books/book";
import { coverHeight, coverWidth, paintCover } from "../ink/paint-cover";

// A book with a cover, a back and pages. Every size is a number times --u,
// so the parent decides how big it is. The ink canvas moves --sideways and --upwards.

const turned =
  "[transform:perspective(calc(1100*var(--u)))_rotateY(var(--sideways,28deg))_rotateX(var(--upwards,3deg))] transform-3d";
const placed =
  "absolute top-1/2 left-1/2 mt-[calc(-124*var(--u))] ml-[calc(-84*var(--u))] h-[calc(248*var(--u))] w-[calc(168*var(--u))]";
const back =
  "top-0 left-0 h-full w-[calc(30*var(--u))] [transform:translateX(calc(-15*var(--u)))_rotateY(-90deg)] brightness-70";
const pages =
  "top-[calc(3*var(--u))] right-0 h-[calc(100%-6*var(--u))] w-[calc(30*var(--u))] [transform:translateX(calc(15*var(--u)))_rotateY(90deg)] bg-[repeating-linear-gradient(90deg,#fff_0_1px,#dcd8cf_1px_3px)]";
const front =
  "inset-0 size-full [transform:translateZ(calc(15*var(--u)))] rounded-[calc(2*var(--u))_calc(6*var(--u))_calc(6*var(--u))_calc(2*var(--u))]";

type Props = ComponentProps<"button"> & { book: Book };

export function Book3D({ book, className = "", ...rest }: Props) {
  return (
    <button className={`cursor-pointer ${placed} ${turned} ${className}`} {...rest}>
      <BookFaces book={book} />
    </button>
  );
}

type StandingProps = {
  book: Book;
  bookRef: RefCallback<HTMLElement>;
  coverRef: RefCallback<HTMLElement>;
};

/** The same book, but only to look at. It shows itself when the dots of ink have landed. */
export function StandingBook({ book, bookRef, coverRef }: StandingProps) {
  return (
    <div
      ref={bookRef}
      className={`opacity-0 transition-opacity data-arrived:opacity-100 ${placed} ${turned}`}
    >
      <BookFaces book={book} coverRef={coverRef} />
    </div>
  );
}

type FacesProps = { book: Book; coverRef?: RefCallback<HTMLElement> };

function BookFaces({ book, coverRef }: FacesProps) {
  return (
    <>
      <i className={`absolute backface-hidden ${back}`} style={{ background: book.colour }} />
      <i className={`absolute backface-hidden ${pages}`} />
      <Cover book={book} canvasRef={coverRef} className={`absolute backface-hidden ${front}`} />
    </>
  );
}

type CoverProps = {
  book: Pick<Book, "title" | "colour" | "clips">;
  className: string;
  canvasRef?: RefCallback<HTMLElement>;
};

/** The front of a book, flat. It is painted again on every render, which is rare and quick. */
export function Cover({ book, className, canvasRef }: CoverProps) {
  function paint(canvas: HTMLCanvasElement | null) {
    if (canvas) paintCover(canvas, book);
    return canvasRef?.(canvas);
  }
  return (
    <canvas
      ref={paint}
      width={coverWidth}
      height={coverHeight}
      aria-hidden
      className={`block ${className}`}
    />
  );
}
