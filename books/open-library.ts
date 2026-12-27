import { z } from "zod";
import type { BookInfo } from "./book";

// Runs on the server. Looks up a book on Open Library, a free catalog of books.
// Their docs: https://openlibrary.org/dev/docs/api/search

const longestSearch = 5000; // milliseconds, for everything together
const mostSubjects = 10;

const notFound: BookInfo = { status: "not found" };

// Everything can be missing, because anybody can edit this catalog.
const answerShape = z.object({
  docs: z.array(
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      author_name: z.array(z.string()).default([]),
      author_alternative_name: z.array(z.string()).default([]),
      first_publish_year: z.number().optional(),
      edition_count: z.number().default(0),
      subject: z.array(z.string()).default([]),
    }),
  ),
});
type CatalogBook = z.infer<typeof answerShape>["docs"][number];

export async function findBook(title: string, author: string): Promise<BookInfo> {
  const signal = AbortSignal.timeout(longestSearch);
  try {
    // With a subtitle, the catalog often finds only "Summary of ..." books. Then we try without it.
    const names = [...new Set([title, withoutSubtitle(title)])];
    for (const name of names) {
      const books = await search(name, author, signal);
      const match = pickBest(books, title, author);
      if (match) return toInfo(match, author);
    }
  } catch (error) {
    console.warn("Open Library:", error);
  }
  return notFound;
}

async function search(title: string, author: string, signal: AbortSignal) {
  const address = new URL("https://openlibrary.org/search.json");
  address.searchParams.set("title", title);
  if (author) address.searchParams.set("author", author);
  address.searchParams.set("fields", Object.keys(answerShape.shape.docs.element.shape).join());
  address.searchParams.set("limit", "10");

  const response = await fetch(address, { headers: { "User-Agent": whoWeAre() }, signal });
  if (!response.ok) throw new Error(`It said ${response.status}`);
  return answerShape.parse(await response.json()).docs;
}

/** They ask for the name of the app and an email, so they can reach us if something goes wrong. */
function whoWeAre() {
  const email = process.env.OPEN_LIBRARY_EMAIL;
  return email ? `LostThePlot (${email})` : "LostThePlot";
}

/** Many books can have the same title. The one with the most editions is the famous one. */
function pickBest(books: CatalogBook[], title: string, author: string) {
  const isExact = (book: CatalogBook) => namesOf(book).includes(plain(title));
  return books
    .filter((book) => isSameTitle(book, title) && isSameAuthor(book, author))
    .sort(
      (a, b) => Number(isExact(b)) - Number(isExact(a)) || b.edition_count - a.edition_count,
    )[0];
}

function isSameTitle(book: CatalogBook, title: string) {
  const names = namesOf(book);
  return names.includes(plain(title)) || names.includes(plain(withoutSubtitle(title)));
}

const namesOf = ({ title, subtitle = "" }: CatalogBook) =>
  [title, withoutSubtitle(title), `${title} ${subtitle}`].map(plain);

const isSameAuthor = (book: CatalogBook, author: string) =>
  !author ||
  [...book.author_name, ...book.author_alternative_name].some((name) => isSamePerson(name, author));

/** "Premchand" is "Munshi Premchand", and "JK Rowling" is "J. K. Rowling". */
function isSamePerson(name: string, typed: string) {
  if (plain(name).replaceAll(" ", "") === plain(typed).replaceAll(" ", "")) return true;
  const nameWords = plain(name).split(" ");
  const typedWords = plain(typed)
    .split(" ")
    .filter((word) => word.length > 1);
  return typedWords.length > 0 && typedWords.every((word) => nameWords.includes(word));
}

function toInfo(book: CatalogBook, author: string): BookInfo {
  const names = book.author_name;
  return {
    status: "found",
    title: book.title,
    author: names.find((name) => author && isSamePerson(name, author)) ?? names[0] ?? "",
    year: book.first_publish_year,
    subjects: book.subject.slice(0, mostSubjects),
  };
}

/** "Sapiens: A Brief History of Humankind" → "Sapiens" */
const withoutSubtitle = (title: string) => title.split(/[:;(]| [-–—] /)[0].trim() || title;

/** Without capitals, accents and punctuation. The marks on Indian letters stay, they are real vowels. */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
