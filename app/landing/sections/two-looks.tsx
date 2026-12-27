"use client";

import { useState, type CSSProperties } from "react";
import { page, title, underTitle } from "../parts/looks";
import { Clip } from "../parts/clip";

const label =
  "pointer-events-none absolute bottom-5.5 rounded-[20px] bg-white px-4 py-1.5 font-medium";

/** The same moment of the same book, in both looks. The handle in the middle moves. */
export function TwoLooks() {
  const [split, setSplit] = useState(50);
  return (
    <section className={`${page} pt-[clamp(100px,13vw,200px)]`}>
      <h2 className={title}>Day one picks the look. The book keeps it.</h2>
      <div
        style={{ "--split": `${split}%` } as CSSProperties}
        className={`${underTitle} relative aspect-[16/8.5] max-h-[82vh] w-full overflow-hidden rounded-[clamp(26px,3vw,44px)] max-sm:aspect-square`}
      >
        <Clip scene="elephant-color" focus={0.55} className="absolute inset-0" />
        <Clip
          scene="elephant-paper"
          focus={0.45}
          className="absolute inset-0 [clip-path:inset(0_0_0_var(--split))]"
        />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label="Compare flat and cut paper"
          className="peer absolute inset-0 m-0 size-full cursor-ew-resize opacity-0"
        />
        <span className="pointer-events-none absolute top-1/2 left-(--split) -m-8 grid size-16 place-items-center rounded-full bg-ink peer-focus-visible:outline-3 peer-focus-visible:outline-white">
          <svg
            viewBox="0 0 26 26"
            aria-hidden
            className="w-6.5 fill-none stroke-white stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
          >
            <path d="M9 7l-6 6 6 6M17 7l6 6-6 6" />
          </svg>
        </span>
        <span className={`${label} left-5.5`}>Flat</span>
        <span className={`${label} right-5.5`}>Cut paper</span>
      </div>
    </section>
  );
}
