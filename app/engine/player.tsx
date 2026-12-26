import { useEffect, useRef, useState } from "react";
import { toBuffer, type Film } from "@/engine";
import { Button } from "./button";
import { playFilm } from "./play-film";

type Props = {
  film: Film;
  /** True while the video is being saved. Saving paints on the same canvas, so we can't play then. */
  locked: boolean;
};

/** Shows a film, with a Play button and a slider. */
export function Player({ film, locked }: Props) {
  const [wantsToPlay, setWantsToPlay] = useState(false);
  const [second, setSecond] = useState(0);
  const isPlaying = wantsToPlay && !locked;

  const screen = useRef<HTMLDivElement>(null);
  const music = useRef<Promise<AudioBuffer> | null>(null);
  const startFrom = useRef(0);

  // Put the film's canvas on the page, and show one picture from near the start.
  useEffect(() => {
    screen.current!.replaceChildren(film.canvas);
    film.draw(Math.min(2.2, film.seconds * 0.4));
  }, [film]);

  // Play until someone presses Pause, or the film ends.
  useEffect(() => {
    if (!isPlaying) return;
    music.current ??= toBuffer(film);
    return playFilm({
      film,
      music: music.current,
      from: startFrom.current,
      onSecond: goTo,
      onEnd: () => {
        goTo(0);
        setWantsToPlay(false);
      },
    });
  }, [isPlaying, film]);

  function goTo(newSecond: number) {
    startFrom.current = newSecond;
    setSecond(newSecond);
  }

  function moveSlider(newSecond: number) {
    setWantsToPlay(false);
    goTo(newSecond);
    film.draw(newSecond);
  }

  return (
    <div className="grid gap-3">
      <div
        ref={screen}
        className="aspect-video overflow-hidden rounded-xl bg-black/40 [&>canvas]:block [&>canvas]:w-full"
      />
      <div className="flex items-center gap-4">
        <Button colour="white" disabled={locked} onClick={() => setWantsToPlay(!wantsToPlay)}>
          {isPlaying ? "Pause" : "Play"}
        </Button>
        <input
          type="range"
          aria-label="Place in the film"
          min={0}
          max={film.seconds}
          step={0.01}
          value={second}
          disabled={locked}
          onChange={(event) => moveSlider(Number(event.target.value))}
          className="min-h-11 flex-1 accent-amber-300"
        />
        <span className="tabular-nums">{second.toFixed(1)} s</span>
      </div>
    </div>
  );
}
