"use client";

import { useState } from "react";
import { page, title, underTitle } from "../parts/looks";
import { Clip } from "../parts/clip";
import { anyBooks } from "./sample-books";

/** Four books next to each other. The one you point at gets wide and tells its story. */
export function AnyBook() {
  const [openOne, setOpenOne] = useState(0);
  return (
    <section>
      <h2 className={`${page} ${title}`}>Any book. Your version.</h2>
      <div
        className={`${underTitle} flex h-[min(74vh,700px)] gap-2.5 px-2.5 max-[760px]:h-[66vh] max-[760px]:snap-x max-[760px]:snap-mandatory max-[760px]:overflow-x-auto max-[760px]:px-5 max-[760px]:[scrollbar-width:none]`}
      >
        {anyBooks.map((book, i) => (
          <Panel key={book.title} {...book} isOpen={i === openOne} onOpen={() => setOpenOne(i)} />
        ))}
      </div>
    </section>
  );
}

type PanelProps = {
  title: string;
  scene: string;
  focus: number;
  words: string;
  isOpen: boolean;
  onOpen: () => void;
};

function Panel({ title, scene, focus, words, isOpen, onOpen }: PanelProps) {
  return (
    <button
      onPointerEnter={(event) => event.pointerType === "mouse" && onOpen()}
      onFocus={onOpen}
      onClick={onOpen}
      className={`relative min-w-0 basis-0 cursor-pointer overflow-hidden rounded-[36px] text-left text-white transition-[flex-grow] duration-800 ease-settle motion-reduce:transition-none max-[760px]:flex-[0_0_82vw] max-[760px]:snap-center ${isOpen ? "grow-[3.6]" : "grow"}`}
    >
      <Clip scene={scene} focus={focus} className="absolute inset-0" />
      <span className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent via-45% to-black/70" />
      <b className="absolute top-6 right-4 left-7 text-[21px] leading-[1.1] font-semibold tracking-[-0.03em]">
        {title}
      </b>
      <span
        className={`absolute bottom-7 left-7 w-[min(25em,48vw)] text-[clamp(20px,2.2vw,32px)] leading-[1.16] font-medium tracking-[-0.03em] transition-opacity duration-400 max-[760px]:right-6 max-[760px]:w-auto max-[760px]:opacity-100 ${isOpen ? "delay-350" : "opacity-0"}`}
      >
        {words}
      </span>
    </button>
  );
}
