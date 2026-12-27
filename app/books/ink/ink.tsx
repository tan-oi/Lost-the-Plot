"use client";

import { useEffect, useRef } from "react";
import { App, useIsProcessing } from "../machine/app-context";
import { sceneOf } from "./scene";
import { startStage, type Stage } from "./stage";

/** The two canvases of the app: the film behind the pages, and the ink in front of them. */
export function Ink() {
  const state = App.useSelector((snapshot) => snapshot);
  const isProcessing = useIsProcessing();
  const room = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage>(null);

  useEffect(() => {
    stage.current = startStage({ room: room.current!, ink: ink.current! });
    return () => stage.current?.stop();
  }, []);

  // Runs after the page has changed, so the canvas can find the new book or orb.
  useEffect(() => stage.current?.show(sceneOf(state, isProcessing)), [state, isProcessing]);

  return (
    <>
      <canvas
        ref={room}
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 size-full"
      />
      <canvas ref={ink} aria-hidden className="pointer-events-none fixed inset-0 z-20 size-full" />
    </>
  );
}
