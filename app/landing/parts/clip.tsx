"use client";

import type { CSSProperties } from "react";
import { isCalm } from "@/app/books/ink/word-dust";
import { whileSeen } from "../film/when-seen";

type Props = {
  /** The name of a scene in public/films. */
  scene: string;
  /** Where the important thing is, from 0 (left) to 1 (right). A narrow place shows only a part. */
  focus?: number;
  className?: string;
};

/** A short, silent piece of a real film. It plays only while it is on the screen. */
export function Clip({ scene, focus = 0.5, className = "" }: Props) {
  return (
    <video
      ref={playWhileSeen}
      src={`/films/${scene}.mp4`}
      poster={`/films/${scene}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      style={{ "--focus": `${focus * 100}%` } as CSSProperties}
      className={`block size-full object-cover object-(--focus) ${className}`}
    />
  );
}

function playWhileSeen(video: HTMLVideoElement | null) {
  if (!video || isCalm()) return;
  return whileSeen(video, () => {
    // The browser may say no, for example to save the battery. Then the still picture stays.
    video.play().catch(() => {});
    return () => video.pause();
  });
}
