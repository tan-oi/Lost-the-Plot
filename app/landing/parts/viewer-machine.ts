import { assign, setup } from "xstate";

// A whole film over the page. It opens from the place they pressed.

export type Showing = { film: string; title: string; from: { x: number; y: number } };

export const viewerMachine = setup({
  types: {
    context: {} as Showing,
    events: {} as ({ type: "WATCH" } & Showing) | { type: "CLOSE" },
  },
}).createMachine({
  context: { film: "", title: "", from: { x: 0, y: 0 } },
  initial: "closed",
  states: {
    closed: {
      on: {
        WATCH: {
          target: "open",
          actions: assign(({ event: { film, title, from } }) => ({ film, title, from })),
        },
      },
    },
    open: { on: { CLOSE: "closing" } },
    // The film gets smaller again. It takes as long as the animation in viewer.tsx.
    closing: { after: { 600: "closed" } },
  },
});
