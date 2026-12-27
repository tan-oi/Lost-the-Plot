import type { ReactNode } from "react";
import { page } from "../parts/looks";
import { Clip } from "../parts/clip";
import { TalkingDot } from "../parts/talking-dot";

export function How() {
  return (
    <section className={`${page} py-[clamp(70px,10vw,150px)]`}>
      <p className="text-[clamp(36px,6.7vw,104px)] leading-[1.1] font-medium tracking-[-0.05em]">
        Read a few pages. Say what you remember{" "}
        <Pill isWide>
          <TalkingDot />
        </Pill>{" "}
        even if it’s wrong. Watch it happen{" "}
        <Pill>
          <Clip scene="sea-boat" focus={0.54} />
        </Pill>{" "}
        then read on to find out what’s next{" "}
        <Pill>
          <Clip scene="sea-sharks" focus={0.84} />
        </Pill>{" "}
        and one day you look up and the book is finished.
      </p>
    </section>
  );
}

/** A small round window in the text. */
function Pill({ isWide = false, children }: { isWide?: boolean; children: ReactNode }) {
  return (
    <span
      className={`mx-[0.06em] inline-block h-[0.84em] overflow-hidden rounded-[0.42em] align-[-0.1em] ${isWide ? "w-[1.95em] bg-tint" : "w-[1.75em]"}`}
    >
      {children}
    </span>
  );
}
