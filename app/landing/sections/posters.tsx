"use client";

import { useState } from "react";
import { page, title } from "../parts/looks";
import { Clip } from "../parts/clip";
import { useWatch } from "../parts/viewer";
import { finishedBooks } from "./sample-books";

// The posters lie on each other, like cards in a hand.
const places = [
  {
    poster:
      "[transform:rotate(-7deg)_translate(9%,5%)] max-sm:[transform:rotate(-7deg)_translate(26%,5%)]",
    words: "left-[7cqw]",
  },
  { poster: "z-1", words: "left-[7cqw]" },
  {
    poster:
      "[transform:rotate(7deg)_translate(-9%,5%)] max-sm:[transform:rotate(7deg)_translate(-26%,5%)]",
    words: "left-[19cqw]",
  },
];

export function Posters() {
  const [director, setDirector] = useState("");
  const watch = useWatch();

  return (
    <section className="overflow-hidden pt-[clamp(100px,13vw,200px)]">
      <div className={`${page} flex flex-wrap items-end justify-between gap-x-10 gap-y-6.5`}>
        <div>
          <h2 className={title}>Then show off.</h2>
          <p className="mt-4.5 max-w-[27em] text-[clamp(18px,1.7vw,23px)] leading-[1.4]">
            Finish a book and it gets a poster, with your name where the director’s goes. A shelf of
            them beats “I’ve been meaning to read that”.
          </p>
        </div>
        <label className="block font-medium">
          Who’s directing?
          <input
            value={director}
            onChange={(event) => setDirector(event.target.value)}
            maxLength={22}
            placeholder="Your name"
            autoComplete="off"
            className="mt-2.5 block h-14 w-[290px] max-w-full rounded-[28px] bg-tint px-6 text-lg font-normal"
          />
        </label>
      </div>

      <div className="flex justify-center px-5 pt-[clamp(40px,6vw,84px)] pb-[clamp(50px,6vw,80px)] max-sm:px-0">
        {finishedBooks.map(({ title, scene, focus, film }, i) => (
          <button
            key={title}
            aria-label={`Play ${title}`}
            onClick={(event) => watch(film, title, event.currentTarget)}
            className={`@container relative aspect-2/3 min-w-0 flex-[0_1_370px] cursor-pointer overflow-hidden rounded-[20px] text-left text-white transition-transform duration-700 ease-settle hover:z-2 hover:[transform:translateY(-3%)] focus-visible:z-2 focus-visible:[transform:translateY(-3%)] motion-reduce:transition-none max-sm:flex-[0_0_58vw] ${places[i].poster}`}
          >
            <Clip scene={scene} focus={focus} className="absolute inset-0" />
            <span className="absolute inset-0 bg-linear-to-b from-transparent from-35% to-black/80" />
            <b
              className={`absolute right-[7cqw] bottom-[21cqw] text-[12.5cqw] leading-[0.92] font-semibold tracking-[-0.055em] ${places[i].words}`}
            >
              {title}
            </b>
            <span
              className={`absolute right-[7cqw] bottom-[7cqw] text-[max(13px,4.7cqw)] leading-tight font-medium wrap-anywhere ${places[i].words}`}
            >
              As remembered by {director.trim() || "you"}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
