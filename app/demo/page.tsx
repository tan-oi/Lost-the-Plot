import type { Metadata } from "next";
import Link from "next/link";
import { AppLink } from "../landing/parts/app-link";
import { FilmTable, NextFilm, QuietDot } from "./film-table";

export const metadata: Metadata = { title: "Films, Lost the Plot" };

const button = "rounded-[23px] font-medium whitespace-nowrap focus-visible:outline-2";

export default function DemoPage() {
  return (
    <main className="fixed inset-0 overflow-hidden bg-ink">
      <FilmTable
        title="Made with Lost the Plot"
        back={
          <Link
            href="/"
            className={`absolute top-[max(20px,env(safe-area-inset-top))] left-edge bg-white px-5 leading-11 text-ink ${button}`}
          >
            Back
          </Link>
        }
        next={
          <>
            <QuietDot />
            <NextFilm title="your book">Say it, then watch it.</NextFilm>
            <AppLink className={`bg-ink px-5 leading-[46px] text-white ${button}`}>
              Make yours
            </AppLink>
          </>
        }
      />
    </main>
  );
}
