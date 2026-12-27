import { coverOf, type Book } from "@/books/book";
import { fitText, pageFont } from "@/books/lettering";
import { pictureOf } from "@/books/pictures";
import { middlePart, type Picture } from "./pixels";

export const coverWidth = 504;
export const coverHeight = 744;
const pictureTop = 268;
const inkColour = "#0b0b0b";

type CoverBook = Pick<Book, "title" | "colour" | "clips">;

/** Paints the front of a book. A new book is plain ink until its first clip. */
export function paintCover(
  canvas: HTMLCanvasElement,
  book: CoverBook,
  picture: Picture | null = pictureOf(book.clips.at(-1)?.picture),
) {
  const brush = canvas.getContext("2d")!;
  brush.setTransform(canvas.width / coverWidth, 0, 0, canvas.height / coverHeight, 0, 0);
  brush.fillStyle = picture ? book.colour : inkColour;
  brush.fillRect(0, 0, coverWidth, coverHeight);
  if (picture) {
    const height = coverHeight - pictureTop;
    const part = middlePart(picture, coverWidth, height);
    brush.drawImage(picture, ...part, 0, pictureTop, coverWidth, height);
  }
  paintTitle(brush, book.title || " ", picture ? 3 : 6);
}

function paintTitle(brush: CanvasRenderingContext2D, title: string, mostLines: number) {
  brush.letterSpacing = "-2px";
  const { lines, size } = fitText(brush, title, { width: 418, mostLines, biggest: 69 });
  brush.font = `600 ${size}px ${pageFont()}`;
  brush.fillStyle = "white";
  brush.textBaseline = "alphabetic";
  lines.forEach((line, i) => brush.fillText(line, 46, 40 + size * 0.8 + i * size * 0.97));
}

/** Paints the last picture of a book in a square. Used at the foot of a spine. */
export function paintSpinePicture(canvas: HTMLCanvasElement, book: Book) {
  const picture = pictureOf(coverOf(book));
  if (!picture) return;
  const { width, height } = canvas;
  const part = middlePart(picture, width, height);
  canvas.getContext("2d")!.drawImage(picture, ...part, 0, 0, width, height);
}
