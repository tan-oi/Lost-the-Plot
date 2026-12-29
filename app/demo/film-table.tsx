"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BackButton, Pill } from "../books/parts/buttons";
import { Screen } from "../books/parts/screen";
import { openDialog, useWatch, WithViewer } from "../landing/parts/viewer";
import { demoFilms, questionOfDayOne, type DemoFilm } from "./films";
import { flyTo } from "./fly-to";

const corner = "absolute top-[max(20px,env(safe-area-inset-top))]";
// Nobody puts cards on a table perfectly straight.
const tilts = [-0.8, 1.1, -1.3, 0.9, -1, 1.4, -0.7];

/** Big Latin letters look good close together. Indian letters need their room. */
const spaceFor = (title: string, tight: string) =>
  /\p{Script=Latin}/u.test(title) ? tight : "leading-[1.3]";

type Props = {
  title: string;
  /** The button at the top left. */
  back: ReactNode;
  /** The white card: the film that comes next. */
  next: ReactNode;
};

/** All our films on one table, seen from above. Press a card, and the camera flies down to it. */
export function FilmTable({ title, back, next }: Props) {
  const [opened, setOpened] = useState<number | null>(null);
  const table = useRef<HTMLUListElement>(null);
  const hidden = opened === null ? "" : "pointer-events-none opacity-0";

  return (
    <WithViewer>
      <Screen name={title} className="z-30 overflow-hidden bg-ink text-white">
        {back}
        <h1 className={`${corner} right-edge text-lg/[44px] font-medium`}>{title}</h1>

        <ul
          ref={table}
          className="absolute inset-x-edge top-[calc(max(20px,env(safe-area-inset-top))+62px)] bottom-[max(22px,env(safe-area-inset-bottom))] grid origin-top-left grid-cols-2 grid-rows-[repeat(6,minmax(0,1fr))_auto] gap-2.5 transition-transform duration-900 ease-settle motion-reduce:transition-none wide:grid-cols-4 wide:grid-rows-[repeat(3,minmax(0,1fr))_auto] wide:gap-4"
        >
          {demoFilms.map((film, i) => (
            <Fragment key={film.film}>
              <li
                data-film={film.film}
                style={{ rotate: `${opened === i ? 0 : tilts[i % tilts.length]}deg` }}
                className={`transition-[opacity,rotate] duration-500 first:col-span-2 first:row-span-2 nth-last-[-n+3]:col-span-2 hover:z-1 motion-reduce:transition-none ${opened === i ? "" : hidden}`}
              >
                <Card film={film} place={i} isOpened={opened === i} onOpen={() => setOpened(i)} />
              </li>
              {i === 0 && (
                <li
                  className={`flex items-center rounded-[20px] border border-white/25 p-2.5 text-[clamp(14px,1.5vw,23px)] leading-[1.2] font-medium text-balance transition-opacity duration-500 wide:p-5 ${hidden}`}
                >
                  {questionOfDayOne}
                </li>
              )}
            </Fragment>
          ))}
          <li
            className={`col-span-2 flex min-w-0 items-center gap-4 rounded-[20px] bg-white p-2.5 pl-5 text-ink transition-opacity duration-500 wide:col-span-4 ${hidden}`}
          >
            {next}
          </li>
        </ul>

        {opened !== null && (
          <Details table={table} place={opened} onClose={() => setOpened(null)} />
        )}
      </Screen>
    </WithViewer>
  );
}

type CardProps = {
  film: DemoFilm;
  place: number;
  isOpened: boolean;
  onOpen: () => void;
};

function Card({ film, place, isOpened, onOpen }: CardProps) {
  const { title, part, language, lang } = film;
  return (
    <button
      onClick={onOpen}
      style={{ animationDelay: `${place * 70}ms` }}
      className="relative block size-full animate-drop cursor-pointer overflow-hidden rounded-[20px] text-left transition-[scale] duration-450 ease-settle hover:scale-102 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white motion-reduce:animate-none motion-reduce:transition-none"
    >
      <Image
        src={`/films/${film.film}.jpg`}
        alt=""
        fill
        sizes="(max-width: 800px) 100vw, 50vw"
        className="object-cover"
      />
      <span
        className={`absolute inset-0 flex flex-col justify-end bg-linear-to-b from-transparent from-25% via-black/80 via-72% to-black p-2.5 font-medium transition-opacity duration-300 wide:p-5 ${place === 0 ? "text-[clamp(24px,2.5vw,42px)]" : "text-[clamp(15px,1.5vw,23px)]"} ${isOpened ? "opacity-0" : ""}`}
      >
        <span className="text-[13px] leading-[1.4] text-white/80 wide:text-base">
          {part ?? language}
        </span>
        <span lang={lang} className={spaceFor(title, "leading-[1.1] tracking-[-0.02em]")}>
          {title}
        </span>
      </span>
    </button>
  );
}

type DetailsProps = {
  table: RefObject<HTMLUListElement | null>;
  place: number;
  onClose: () => void;
};

/** What we know about one film, next to its card. Escape goes back to the table. */
function Details({ table, place, onClose }: DetailsProps) {
  const watch = useWatch();
  const box = useRef<HTMLButtonElement>(null);
  const { film, title, part, author, note, language, lang, words, english, seconds } =
    demoFilms[place];

  useEffect(() => {
    const card = table.current!.querySelector<HTMLElement>(`[data-film="${film}"]`)!;
    return flyTo(table.current!, card, box.current!);
  }, [table, film]);

  return (
    <dialog
      ref={openDialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 grid size-full max-h-none max-w-none grid-rows-[32%_minmax(0,1fr)] gap-6 bg-transparent px-edge pt-[calc(max(20px,env(safe-area-inset-top))+62px)] pb-[max(22px,env(safe-area-inset-bottom))] text-white outline-none backdrop:bg-transparent wide:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] wide:grid-rows-1 wide:gap-[4vw]"
    >
      <div className={`${corner} left-0 h-15.5 w-full bg-ink`}>
        <BackButton onFilm onClick={onClose} />
      </div>
      {/* The card flies to this place. A press on it plays the film too. */}
      <button
        ref={box}
        aria-hidden
        tabIndex={-1}
        onClick={(event) => watch(film, title, event.currentTarget)}
        className="cursor-pointer"
      />
      <div className="max-h-full overflow-y-auto overscroll-contain transition-[opacity,translate] delay-250 duration-500 ease-settle motion-reduce:transition-none wide:self-center starting:translate-y-6 starting:opacity-0">
        {part && <p className="mb-2 font-medium text-white/70">{part}</p>}
        <h2
          lang={lang}
          className={`text-[clamp(30px,3.6vw,60px)] font-medium text-balance ${spaceFor(title, "leading-none tracking-[-0.04em]")}`}
        >
          {title}
        </h2>
        <p className="mt-4 text-[clamp(17px,1.5vw,22px)] leading-[1.35] text-pretty">{note}</p>
        <Pill
          look="mainOnFilm"
          className="mt-5"
          onClick={(event) => watch(film, title, event.currentTarget)}
        >
          Play the film
        </Pill>
        <h3 className="mt-7 text-white/60">The words it was given</h3>
        <p lang={lang} className="mt-1 text-[clamp(16px,1.25vw,20px)] leading-[1.55] text-pretty">
          “{words}”
        </p>
        {english && (
          <>
            <h3 className="mt-5 text-white/60">In English, in short</h3>
            <p className="mt-1 leading-[1.5] text-pretty">{english}</p>
          </>
        )}
        <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 leading-[1.4] [&_dt]:text-white/60">
          {author && (
            <>
              <dt>Book by</dt>
              <dd lang={lang}>{author}</dd>
            </>
          )}
          <dt>Language</dt>
          <dd>{language}</dd>
          <dt>Length</dt>
          <dd>{seconds} seconds</dd>
        </dl>
      </div>
    </dialog>
  );
}

/** The words of the white card. */
export function NextFilm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p role="status" className="min-w-0 flex-1 leading-[1.3]">
      <b className="block truncate font-medium">Next: {title}</b>
      <span className="block text-soft">{children}</span>
    </p>
  );
}

/** The black dot of the white card, when it is not talking. */
export const QuietDot = () => (
  <span aria-hidden className="block size-5 shrink-0 rounded-full bg-ink" />
);
