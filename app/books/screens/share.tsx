import { useEffect, useRef, useState } from "react";
import { loadDirector, saveDirector } from "@/books/director";
import { paintDay, paintPoster, shareScenes, shareSizes } from "@/books/share-picture";
import { shareMessage } from "@/books/texts";
import { App, useOpenBook } from "../machine/app-context";
import { LinkButton, Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";
import { hasShareMenu, sendPicture } from "../parts/send-picture";

/** Until the film is open. */
const noScene = { says: "", at: 0, middle: 0.5 };

/** After a film: a picture of it to send to somebody. A finished book gets a poster. */
export function Share() {
  const app = App.useActorRef();
  const book = useOpenBook();
  const showing = App.useSelector(({ context }) => context.showing);
  const film = App.useSelector(({ context }) => context.filmToShare);
  const [turn, setTurn] = useState(0);
  const [director, setDirector] = useState(loadDirector);
  const canvas = useRef<HTMLCanvasElement>(null);

  const isPoster = showing.kind === "movie";
  const index = isPoster ? book.clips.length - 1 : showing.index;
  const day = index + 1;
  const scenes = film ? shareScenes(film, book.clips[index]) : [];
  const { says, at, middle } = scenes[turn % scenes.length] ?? noScene;
  const { title } = book;

  useEffect(() => {
    if (!film) return;
    const picture = { film, scene: { says, at, middle }, title };
    if (isPoster) paintPoster(canvas.current!, { ...picture, director });
    else paintDay(canvas.current!, { ...picture, day });
  }, [film, says, at, middle, title, isPoster, day, director]);

  function send() {
    const name = isPoster ? title : `${title}, day ${day}`;
    void sendPicture(canvas.current!, name, shareMessage(book, isPoster ? null : day));
  }

  return (
    <Screen
      name="Share"
      className="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] px-edge pt-[max(24px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <h1 className="text-center text-[clamp(27px,3.4vw,46px)] leading-[1.12] tracking-[-0.035em]">
        {isPoster ? "You finished it!" : `That’s day ${day}.`}
        <span className="block text-soft">
          {isPoster ? "Here’s your poster." : "Make somebody curious."}
        </span>
      </h1>

      <div className="relative my-4">
        <canvas
          ref={canvas}
          {...shareSizes[isPoster ? "poster" : "day"]}
          role="img"
          aria-label={isPoster ? `The poster of ${title}` : `Day ${day} of ${title}: ${says}`}
          className={`absolute inset-0 m-auto max-h-full max-w-full rounded-[18px] outline outline-chip transition-opacity motion-reduce:transition-none ${film ? "" : "opacity-0"}`}
        />
      </div>

      <div className="mx-auto grid w-full max-w-85 justify-items-center gap-1">
        {isPoster && (
          <input
            value={director}
            onChange={(event) => {
              setDirector(event.target.value);
              saveDirector(event.target.value);
            }}
            maxLength={22}
            aria-label="Who’s directing?"
            placeholder="Who’s directing?"
            autoComplete="off"
            className="mb-2 h-[52px] w-full rounded-[26px] bg-chip px-6 text-center text-[17px] select-text placeholder:text-soft focus-visible:outline-2 focus-visible:outline-ink"
          />
        )}
        <Pill className="w-full disabled:opacity-40" disabled={!film} onClick={send}>
          {sendLabel(isPoster, day)}
        </Pill>
        <div>
          {scenes.length > 1 && (
            <LinkButton onClick={() => setTurn((before) => before + 1)}>
              Try another scene
            </LinkButton>
          )}
          <LinkButton onClick={() => app.send({ type: "BACK" })}>Not now</LinkButton>
        </div>
      </div>
    </Screen>
  );
}

function sendLabel(isPoster: boolean, day: number) {
  if (!hasShareMenu()) return isPoster ? "Save the poster" : "Save the picture";
  return isPoster ? "Share the poster" : `Share day ${day}`;
}
