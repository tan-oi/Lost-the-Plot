"use client";

import type { ReactNode } from "react";
import { page, title, underTitle } from "../parts/looks";
import { AppLink } from "../parts/app-link";
import { Clip } from "../parts/clip";
import { TalkingDot } from "../parts/talking-dot";
import { useWatch } from "../parts/viewer";

const card =
  "text-left text-[19px] leading-[1.3] font-medium tracking-[-0.02em] max-[760px]:flex-[0_0_74vw] max-[760px]:snap-center";

/** Two days are filmed. The third one waits until you read on. */
export function Days() {
  return (
    <section className={`${page} pb-[clamp(100px,13vw,200px)]`}>
      <h2 className={`${title} max-w-[12em]`}>The film stops where you stopped reading.</h2>
      <div
        className={`${underTitle} grid grid-cols-3 items-start gap-3.5 max-[760px]:-mx-5 max-[760px]:flex max-[760px]:snap-x max-[760px]:snap-mandatory max-[760px]:overflow-x-auto max-[760px]:px-5 max-[760px]:[scrollbar-width:none]`}
      >
        <DayButton day={1} scene="sea-84-days" focus={0.24}>
          84 days without a fish. So the old man rows out alone.
        </DayButton>
        <DayButton day={2} scene="sea-pull" focus={0.6}>
          A huge fish bites. It pulls his boat for days.
        </DayButton>
        <AppLink className={card}>
          <Picture>
            <TalkingDot />
          </Picture>
          <Words day={3}>Does he get it home? Only one way to find out.</Words>
        </AppLink>
      </div>
    </section>
  );
}

type DayProps = { day: number; scene: string; focus: number; children: ReactNode };

/** Press it, and the real film of that day opens. */
function DayButton({ day, scene, focus, children }: DayProps) {
  const watch = useWatch();
  return (
    <button
      className={`${card} cursor-pointer`}
      onClick={(event) =>
        watch(`sea-day-${day}`, `Day ${day}`, event.currentTarget.firstElementChild!)
      }
    >
      <Picture>
        <Clip scene={scene} focus={focus} />
      </Picture>
      <Words day={day}>{children}</Words>
    </button>
  );
}

const Picture = ({ children }: { children: ReactNode }) => (
  <span className="mb-3.5 block aspect-[4/4.6] overflow-hidden rounded-[clamp(26px,3vw,44px)] bg-tint">
    {children}
  </span>
);

const Words = ({ day, children }: { day: number; children: ReactNode }) => (
  <>
    Day {day}
    <small className="block text-base font-normal tracking-normal text-soft">{children}</small>
  </>
);
