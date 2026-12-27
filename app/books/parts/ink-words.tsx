"use client";

import { useEffect, useState } from "react";
import { toLines } from "@/books/texts";
import { dustWord } from "../ink/word-dust";

const mostWords = 20;
const lineSeconds = 5;

/** Words that come out of the orb as ink. When there are too many, the orb eats them and goes on. */
export function InkWords({ text }: { text: string }) {
  const words = text.split(" ").filter(Boolean);
  const page = Math.floor(Math.max(0, words.length - 1) / mostWords);
  const visible = words.slice(page * mostWords, (page + 1) * mostWords);

  return (
    <p className="absolute inset-x-0 top-0 mx-auto max-w-[24em] text-center text-[clamp(21px,2.6vw,36px)] leading-[1.3] tracking-[-0.02em]">
      {visible.map((word, i) => (
        <span key={`${page} ${i}`} ref={dustWord} className="mx-[0.13em] inline-block">
          {word}
        </span>
      ))}
    </p>
  );
}

/** Says their own words back, line by line, while the clip is being made. */
export function RetoldWords({ words }: { words: string }) {
  const lines = toLines(words);
  const turn = useTurns(lineSeconds);
  if (lines.length === 0) return null;
  return <InkWords key={turn} text={lines[turn % lines.length]} />;
}

/** Counts up, one step every few seconds. */
function useTurns(seconds: number) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTurn((before) => before + 1), seconds * 1000);
    return () => clearInterval(timer);
  }, [seconds]);
  return turn;
}
