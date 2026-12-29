"use client";

import { createActorContext } from "@xstate/react";
import type { CSSProperties, ReactNode } from "react";
import { viewerMachine } from "./viewer-machine";
import { smallButton } from "./looks";

const Viewer = createActorContext(viewerMachine);

/** The page, with a film screen that can open over it. */
export function WithViewer({ children }: { children: ReactNode }) {
  return (
    <Viewer.Provider>
      {children}
      <ViewerScreen />
    </Viewer.Provider>
  );
}

/** Gives a function that plays a film, and opens it from the element that was pressed. */
export function useWatch() {
  const viewer = Viewer.useActorRef();
  return function watch(film: string, title: string, pressed: Element) {
    const { left, top, width, height } = pressed.getBoundingClientRect();
    const from = { x: left + width / 2, y: top + height / 2 };
    viewer.send({ type: "WATCH", film, title, from });
  };
}

export function openDialog(dialog: HTMLDialogElement | null) {
  dialog?.showModal();
  // Closing it gives the focus back to the button they pressed.
  return () => dialog?.close();
}

// Two circles that open one after the other: first the black, then the film in it.
const circle =
  "absolute inset-0 size-full transition-[clip-path] duration-600 ease-in-out motion-reduce:transition-none starting:[clip-path:circle(0_at_var(--x)_var(--y))]";
const isBig = "[clip-path:circle(150vmax_at_var(--x)_var(--y))]";
const isSmall = "[clip-path:circle(0_at_var(--x)_var(--y))]";

function ViewerScreen() {
  const viewer = Viewer.useActorRef();
  const state = Viewer.useSelector((snapshot) => snapshot);
  if (state.matches("closed")) return null;

  const { film, title, from } = state.context;
  const size = state.matches("closing") ? isSmall : isBig;
  const close = () => viewer.send({ type: "CLOSE" });

  return (
    <dialog
      ref={openDialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      style={{ "--x": `${from.x}px`, "--y": `${from.y}px` } as CSSProperties}
      className="fixed inset-0 size-full max-h-none max-w-none overflow-hidden bg-transparent outline-none backdrop:bg-transparent"
    >
      <div className={`bg-ink ${circle} ${size}`}>
        <video
          src={`/films/${film}.mp4`}
          autoPlay
          playsInline
          onEnded={close}
          onClick={close}
          className={`object-contain delay-300 ${circle} ${size}`}
        />
        <button
          onClick={close}
          className={`${smallButton} absolute top-4.5 left-[max(20px,3vw)] bg-white text-ink`}
        >
          Close
        </button>
      </div>
    </dialog>
  );
}
