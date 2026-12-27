import { useRef, type PointerEvent, type WheelEvent } from "react";

const farEnough = 34; // pixels
const wheelPause = 450; // milliseconds. One push of a trackpad sends many wheel events.

/** Calls `onSwipe` with 1 for the next one and -1 for the one before. */
export function useSwipe(onSwipe: (by: 1 | -1) => void) {
  const startedAt = useRef<number | null>(null);
  const hasSwiped = useRef(false);
  const wheelWaitsUntil = useRef(0);

  function onPointerDown(event: PointerEvent) {
    startedAt.current = event.clientX;
    hasSwiped.current = false;
  }

  function onPointerMove(event: PointerEvent) {
    if (startedAt.current === null) return;
    const moved = event.clientX - startedAt.current;
    if (Math.abs(moved) < farEnough) return;
    startedAt.current = null;
    hasSwiped.current = true;
    onSwipe(moved < 0 ? 1 : -1);
  }

  function stop() {
    startedAt.current = null;
  }

  function onWheel(event: WheelEvent) {
    if (Math.abs(event.deltaX) < 12 || event.timeStamp < wheelWaitsUntil.current) return;
    wheelWaitsUntil.current = event.timeStamp + wheelPause;
    onSwipe(event.deltaX > 0 ? 1 : -1);
  }

  /** A swipe ends with a click on the book under the finger. That click must do nothing. */
  function onClickCapture(event: { stopPropagation(): void }) {
    if (hasSwiped.current) event.stopPropagation();
    hasSwiped.current = false;
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: stop,
    onWheel,
    onClickCapture,
  };
}
