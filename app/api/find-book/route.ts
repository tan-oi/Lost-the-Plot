import { z } from "zod";
import { findBook } from "@/books/open-library";

// In:  { "title": "name of the book", "author": "who wrote it, or empty" }
// Out: { "status": "found", "title", "author", "year", "subjects" }, or { "status": "not found" }

const bookShape = z.object({
  title: z.string().trim().min(1).max(100),
  author: z.string().trim().max(100),
});

export async function POST(request: Request) {
  const book = bookShape.safeParse(await request.json().catch(() => null));
  if (!book.success) {
    return Response.json({ problem: "We need the name of the book." }, { status: 400 });
  }
  return Response.json(await findBook(book.data.title, book.data.author));
}
