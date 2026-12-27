"use client";

import { Anek_Bangla, Anek_Devanagari, Anek_Tamil } from "next/font/google";
import { useEffect, useState } from "react";
import { isCalm } from "@/app/books/ink/word-dust";
import { page, title } from "../parts/looks";

// Onest has no Indian letters, so these three fonts help.
const hindi = Anek_Devanagari({ weight: "500", subsets: ["devanagari"], preload: false });
const bangla = Anek_Bangla({ weight: "500", subsets: ["bengali"], preload: false });
const tamil = Anek_Tamil({ weight: "500", subsets: ["tamil"], preload: false });

const sentences = [
  { language: "en", words: "Then the dog showed up." },
  { language: "hi", words: "फिर वो कुत्ता आया।", font: hindi.className },
  { language: "bn", words: "তারপর কুকুরটা এল।", font: bangla.className },
  { language: "ta", words: "அப்புறம் அந்த நாய் வந்தது.", font: tamil.className },
  { language: "en-IN", words: "Phir woh kutta aaya, bro." },
];

export function Languages() {
  const [spoken, setSpoken] = useState(0);

  useEffect(() => {
    if (isCalm()) return;
    const next = (now: number) => (now + 1) % sentences.length;
    const timer = setInterval(() => setSpoken(next), 1400);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className={`${page} pt-[clamp(100px,13vw,200px)]`}>
      <h2 className={title}>Remember it in the language you think in.</h2>
      <ul className="mt-[clamp(26px,4vw,52px)]">
        {sentences.map(({ language, words, font }, i) => (
          <li
            key={language}
            lang={language}
            className={`text-[clamp(32px,7.4vw,116px)] leading-[1.2] font-medium transition-colors duration-500 ${font ? `${font} tracking-[-0.015em]` : "tracking-[-0.045em]"} ${i === spoken ? "text-ink" : "text-[#dcdcd9]"}`}
          >
            {words}
          </li>
        ))}
      </ul>
    </section>
  );
}
