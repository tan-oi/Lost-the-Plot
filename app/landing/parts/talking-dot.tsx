"use client";

import { isCalm } from "@/app/books/ink/word-dust";
import { drawTalkingDot } from "../film/draw-talking-dot";
import { whileSeen } from "../film/when-seen";

const sharpness = 1.5;

/** The black dot, talking. */
export function TalkingDot() {
  return (
    <canvas
      ref={(canvas) => (canvas ? animate(canvas) : undefined)}
      aria-hidden
      className="block size-full"
    />
  );
}

function animate(canvas: HTMLCanvasElement) {
  return whileSeen(canvas, () => {
    const brush = canvas.getContext("2d")!;
    canvas.width = canvas.clientWidth * sharpness;
    canvas.height = canvas.clientHeight * sharpness;
    let nextFrame = 0;

    function draw(now: number) {
      drawTalkingDot(brush, canvas.width, canvas.height, now);
      if (!isCalm()) nextFrame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => cancelAnimationFrame(nextFrame);
  });
}
