import type { Metadata } from "next";
import { LostThePlot } from "./lost-the-plot";

export const metadata: Metadata = { title: "Your books, Lost the Plot" };

export default function BooksPage() {
  return <LostThePlot />;
}
