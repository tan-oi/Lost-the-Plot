"use client";

import { useEffect, useRef, useState } from "react";
import { scatter } from "@/app/books/ink/math";
import { isCalm } from "@/app/books/ink/word-dust";
import { page, title } from "../parts/looks";

// The numbers are from Roediger and Karpicke, 2006. The text is our own.

const times = ["5 minutes later", "A week later"] as const;
const groups = [
  { what: "Read it, then read it three more times", kept: [81, 40] },
  { what: "Read it once, then recalled it three times from memory", kept: [75, 61] },
];
const words =
  "So Watson goes to this old house on the moor with the new owner. Everyone there is acting strange. The butler sneaks around at night with a candle, and he turns out to be signalling to somebody outside. There is a story about a giant dog that kills anyone from the family. Holmes says he is too busy in London to come. Then they hear it howl, properly howl, and nobody wants to talk about it.".split(
    " ",
  );
/** For every word: from how many percent on do they still remember it? */
const neededFor = rankWords();

function rankWords() {
  const order = words.map((_, i) => i).sort((a, b) => scatter(a + 0.7) - scatter(b + 0.7));
  return words.map((_, i) => ((order.indexOf(i) + 0.5) / words.length) * 100);
}

export function Recall() {
  const [time, setTime] = useState(0);
  const results = useRef<HTMLDivElement>(null);
  // The week passes by itself, a moment after they see the numbers.
  useEffect(() => whenSeen(results.current!, () => setTime(1)), []);

  return (
    <section className={`${page} pb-[clamp(100px,13vw,200px)]`}>
      <h2 className={`${title} max-w-[12em]`}>
        Rereading feels better. Telling it back lasts longer.
      </h2>
      <div
        role="group"
        aria-label="Time since reading"
        className="mt-[clamp(26px,3.4vw,46px)] mb-[clamp(22px,2.6vw,36px)] inline-flex rounded-[28px] bg-tint p-[5px]"
      >
        {times.map((label, i) => (
          <button
            key={label}
            aria-pressed={i === time}
            onClick={() => setTime(i)}
            className="min-h-[46px] cursor-pointer rounded-[23px] px-5.5 font-medium transition-colors duration-300 aria-pressed:bg-ink aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        ref={results}
        aria-live="polite"
        className="grid grid-cols-2 gap-[clamp(28px,6vw,100px)] max-sm:grid-cols-1 max-sm:gap-11"
      >
        {groups.map(({ what, kept }) => (
          <Group key={what} what={what} percent={kept[time]} />
        ))}
      </div>
      <p className="mt-8.5 max-w-[46em] text-[15px] text-soft">
        How much of a short passage students could still recall. The faded words are the ones they’d
        lost, shown on our own sample text.{" "}
        <a
          href="https://pubmed.ncbi.nlm.nih.gov/16507066/"
          className="underline underline-offset-3"
        >
          Roediger and Karpicke, 2006
        </a>
        . Recalling it from memory is the part Lost the Plot gets you to do.
      </p>
    </section>
  );
}

function Group({ what, percent }: { what: string; percent: number }) {
  return (
    <div>
      <h3 className="text-[clamp(76px,13vw,200px)] leading-[0.86] font-medium tracking-[-0.07em] tabular-nums">
        {percent}%
      </h3>
      <p className="mt-3.5 mb-5.5 min-h-[2.6em] text-[clamp(18px,1.8vw,24px)] leading-[1.3] font-medium tracking-[-0.02em] max-sm:min-h-0">
        {what}
      </p>
      <p aria-hidden className="text-[clamp(17px,1.6vw,21px)] leading-normal max-sm:text-base">
        {words.map((word, i) => (
          <span
            key={i}
            style={{ transitionDelay: `${i * 9}ms` }}
            className={`transition-[opacity,filter] duration-700 motion-reduce:transition-none ${neededFor[i] > percent ? "opacity-7 blur-[3px]" : ""}`}
          >
            {word}{" "}
          </span>
        ))}
      </p>
    </div>
  );
}

/** Calls back once, a moment after the element is on the screen. */
function whenSeen(element: Element, callBack: () => void) {
  let timer = 0;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timer = window.setTimeout(callBack, isCalm() ? 0 : 1500);
    },
    { threshold: 0.3 },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    clearTimeout(timer);
  };
}
