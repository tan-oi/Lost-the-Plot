import { get, set } from "idb-keyval";
import type { Book } from "./book";

// Keeps the books in this browser (IndexedDB). There is no account and no server.

const place = "lost-the-plot books";

export const loadBooks = async () => (await get<Book[]>(place)) ?? [];
export const saveBooks = (books: Book[]) => set(place, books);
