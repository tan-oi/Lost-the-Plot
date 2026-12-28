import type { Clip } from "@/books/book";
import { toLines } from "@/books/texts";
import { touch } from "../ink/places";
import { App, useOpenBook } from "../machine/app-context";
import { BackButton } from "../parts/buttons";
import { Screen } from "../parts/screen";

/** Every day of one book. */
export function Clips() {
  const app = App.useActorRef();
  const book = useOpenBook();
  return (
    <Screen
      name="Clips"
      className="overflow-x-hidden overflow-y-auto px-edge pt-[calc(max(20px,env(safe-area-inset-top))+64px)] pb-10"
    >
      <BackButton onClick={() => app.send({ type: "BACK" })} />
      <div className="mx-auto max-w-275">
        <h1 className="text-[clamp(30px,3.6vw,52px)] leading-[1.12] tracking-[-0.035em] text-balance">
          {book.title}
        </h1>
        <div className="mt-5.5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-4.5 gap-y-6.5">
          {book.clips.map((clip, index) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              day={index + 1}
              onPlay={() => app.send({ type: "WATCH_CLIP", index })}
              onShare={() => app.send({ type: "SHARE_CLIP", index })}
            />
          ))}
        </div>
      </div>
    </Screen>
  );
}

type CardProps = { clip: Clip; day: number; onPlay: () => void; onShare: () => void };

const label = "rounded-[19px] bg-white px-4 text-[15px]/[38px] font-medium";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-3";

function ClipCard({ clip, day, onPlay, onShare }: CardProps) {
  return (
    <div className="relative">
      <button
        className={`block w-full cursor-pointer text-left ${focusRing}`}
        onClick={(event) => {
          touch(event.currentTarget);
          onPlay();
        }}
      >
        {/* A small picture from this browser. There is nothing for next/image to make smaller. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clip.picture}
          alt=""
          className="mb-2.5 block aspect-16/10 w-full rounded-[26px] object-cover"
        />
        <span className={`absolute top-3.5 left-3.5 ${label}`}>Play</span>
        <b className="block text-lg font-medium">Day {day}</b>
        <span className="block text-pretty text-soft">{toLines(clip.words, 24)[0]}</span>
      </button>
      <button
        aria-label={`Share day ${day}`}
        className={`absolute top-3.5 right-3.5 cursor-pointer ${label} ${focusRing}`}
        onClick={onShare}
      >
        Share
      </button>
    </div>
  );
}
