"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import { playThrough } from "../film/auto-scroll";
import { turnMusic, wantMusic } from "../film/music";
import { lines, startReel } from "../film/reel";
import { AppLink } from "../parts/app-link";
import { Caption } from "../parts/caption";
import { bigButton, page, smallButton } from "../parts/looks";

const headline = ["Read more books.", "Remember them"];

/** The film at the top. You scroll, and the headline falls into its own dot. */
export function Opening() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const lead = useRef<HTMLDivElement>(null);
  const brain = useRef<HTMLParagraphElement>(null);

  const [line, setLine] = useState<number | null>(null);
  const [isDark, setDark] = useState(false);

  useEffect(() => {
    return startReel(
      {
        section: section.current!,
        stage: stage.current!,
        canvas: canvas.current!,
        headline: title.current!,
        lead: lead.current!,
        brain: brain.current!,
      },
      { onLine: setLine, onDark: setDark },
    );
  }, []);

  useEffect(() => wantMusic(line !== null), [line]);
  useEffect(() => () => wantMusic(false), []);

  return (
    <section ref={section} className="relative h-[840vh]">
      <div
        ref={stage}
        className="sticky top-0 h-lvh min-h-90 overflow-hidden [--low:clamp(34px,6vh,60px)] [--tall:max(100svh,360px)]"
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        <Bar isDark={isDark} onPlay={() => playThrough(section.current!)} leadRef={lead} />
        <Headline titleRef={title} />
        <p
          ref={brain}
          className="pointer-events-none absolute inset-x-0 top-[calc(50%+130px)] z-2 m-auto max-w-[19em] px-5 text-center text-[clamp(24px,3vw,44px)] leading-[1.08] font-medium tracking-[-0.045em] text-balance opacity-0"
        >
          This is your brain, one week after a good book.
        </p>
        {line !== null && <Caption text={lines[line].words} />}
      </div>
    </section>
  );
}

type BarProps = {
  isDark: boolean;
  onPlay: () => void;
  leadRef: RefObject<HTMLDivElement | null>;
};

/** The bar on top, and the first words with the play button. Both can turn the sound on. */
function Bar({ isDark, onPlay, leadRef }: BarProps) {
  const [isLoud, setLoud] = useState(false);

  function changeSound(on: boolean) {
    setLoud(on);
    turnMusic(on);
  }

  return (
    <>
      <div
        className={`${page} relative z-3 flex items-center justify-between gap-3 py-4.5 transition-colors duration-300 ${isDark ? "text-white" : ""}`}
      >
        <a
          href="#top"
          className="flex min-h-11 items-center text-xl font-semibold tracking-[-0.03em] whitespace-nowrap max-sm:text-lg"
        >
          Lost the Plot
        </a>
        <span className="flex gap-2">
          <button
            aria-pressed={isLoud}
            onClick={() => changeSound(!isLoud)}
            className={`${smallButton} ${isDark ? "bg-[rgb(120_130_160/0.35)] text-white" : "bg-tint text-ink"}`}
          >
            {isLoud ? "Sound on" : "Sound off"}
          </button>
          <AppLink
            className={`${smallButton} ${isDark ? "bg-white text-ink" : "bg-ink text-white"}`}
          >
            Open the app
          </AppLink>
        </span>
      </div>

      <div
        ref={leadRef}
        className={`${page} absolute inset-x-0 top-(--tall) z-2 flex -translate-y-[calc(100%+var(--low))] flex-wrap items-center justify-between gap-x-10 gap-y-4.5 md:flex-nowrap max-sm:flex-col max-sm:items-start`}
      >
        <p className="max-w-[31em] text-[clamp(17px,1.6vw,22px)] leading-[1.4]">
          Say what you remember from today’s pages. Lost the Plot turns it into the next scene of
          your film. Want another scene? Read some more.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 sm:gap-x-5">
          <button
            className={`${bigButton} bg-ink text-white`}
            onClick={() => {
              changeSound(true);
              onPlay();
            }}
          >
            <svg viewBox="0 0 14 16" aria-hidden className="w-3.5 fill-current">
              <path d="M1 1l12 7-12 7z" />
            </svg>
            Play with sound
          </button>
          <Link
            href="/demo"
            className="flex min-h-11 items-center font-medium whitespace-nowrap underline decoration-line underline-offset-4 max-sm:text-sm"
          >
            Watch the films
          </Link>
        </div>
      </div>
    </>
  );
}

function Headline({ titleRef }: { titleRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <h1
      ref={titleRef}
      aria-label={`${headline.join(" ")}.`}
      className={`${page} pointer-events-none absolute inset-x-0 top-[calc((64px+var(--tall)-var(--low)-var(--lead))/2)] z-1 -translate-y-1/2 text-[min(11.4vw,calc(var(--tall)*0.25),200px)] leading-[0.88] font-medium tracking-[-0.065em] whitespace-nowrap [--lead:95px] sm:portrait:text-[min(19vw,calc(var(--tall)*0.14))] max-sm:text-[min(19vw,calc((var(--tall)-var(--low)-var(--lead)-104px)/4.4))] max-sm:[--lead:167px]`}
    >
      {headline.map((line, i) => (
        <span key={line} aria-hidden className="block">
          {line.split(" ").map((word, j, words) => (
            <Fragment key={word}>
              <span className="-ml-[0.05em] inline-block max-sm:block portrait:block">
                {[...word].map((letter, k) => (
                  <Letter key={k} letter={letter} />
                ))}
                {i === 1 && j === words.length - 1 && (
                  <span data-dot className="inline-block w-[0.32em]" />
                )}
              </span>{" "}
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}

const Letter = ({ letter }: { letter: string }) => (
  <span data-letter className="inline-block will-change-transform">
    {letter}
  </span>
);
