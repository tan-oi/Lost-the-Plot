import { beingRead, dayOf, type Book, type BookInfo } from "./book";

// The words on the screens.

const numbers =
  "No One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(
    " ",
  );

export const inWords = (count: number) => numbers[count] ?? String(count);
export const many = (count: number, thing: string) => `${count} ${thing}${count === 1 ? "" : "s"}`;

/** How today's clip is going. These are the states of app/books/machine/day-machine.ts. */
export type Status = "asking" | "processing" | "failed" | "ready";

export function greeting(hour: number) {
  if (hour < 5 || hour >= 17) return "Good evening.";
  return hour < 12 ? "Good morning." : "Good afternoon.";
}

export function onTheGo(books: Book[]) {
  const count = beingRead(books).length;
  if (count === 0) return "Nothing on the go.";
  return count === 1 ? "One book on the go." : `${inWords(count)} books on the go.`;
}

export const seeAllLabel = (books: Book[]) =>
  books.length === 1 ? "See your book" : `See all ${inWords(books.length).toLowerCase()} books`;

const statusLines: Record<Exclude<Status, "asking">, string> = {
  processing: "Making your clip",
  failed: "Your words are waiting",
  ready: "Ready to watch",
};

/** The small line under a book on the home screen. */
export function bookLine(book: Book, status: Status) {
  if (status !== "asking") return statusLines[status];
  if (book.isFinished) return many(book.clips.length, "clip");
  if (book.isSample) return "A sample book. Open it and have a look.";
  return book.clips.length > 0 ? "Ready for today" : "Say what happens in chapter one";
}

/** The small line under the title, on the page of one book. */
export function historyLine(book: Book, status: Status) {
  if (status !== "asking") return statusLines[status];
  const count = book.clips.length;
  if (count === 0) return "No clips yet";
  return book.isFinished
    ? `You finished it in ${many(count, "day")}`
    : `${many(count, "clip")} so far`;
}

/** Shows which book Open Library found, so they can say if it is another one. */
export function foundLine({ title, author, year }: Extract<BookInfo, { status: "found" }>) {
  return `Found it! ${title}${author && ` by ${author}`}${year ? `, ${year}` : ""}`;
}

export function recordLabel(book: Book, status: Status) {
  if (status === "processing") return "See how it’s going";
  if (status === "failed") return `Finish day ${dayOf(book)}`;
  if (status === "ready") return `Watch day ${dayOf(book)}`;
  return `Record day ${dayOf(book)}`;
}

export const clipsLabel = (count: number) =>
  count === 1 ? "Watch your clip" : `Watch your ${count} clips`;

/** What a friend gets together with the picture. Without a day, the book is finished. */
export function shareMessage({ title }: Book, day: number | null) {
  const news = day
    ? `Day ${day} of ${title}. I said what I remember and got a film.`
    : `I finished ${title}, and I have a film to prove it.`;
  return `${news}\n${location.origin}`;
}

/** Short enough for the back of a thin book: "The Time Machine" → "Time Machine". */
export const shortTitle = (title: string) => title.replace(/^(The|A|An) (?=\S+ \S)/, "");

/** Cuts what they said into lines that are easy to read. */
export function toLines(words: string, longest = 13) {
  const sentences = words.match(/[^.?!।]+[.?!।]*/gu) ?? [];
  return sentences.flatMap((sentence) => cutLine(sentence.trim().split(/\s+/), longest));
}

function cutLine(words: string[], longest: number): string[] {
  if (!words[0]) return [];
  if (words.length <= longest) return [words.join(" ")];
  return [words.slice(0, 9).join(" "), ...cutLine(words.slice(9), longest)];
}
