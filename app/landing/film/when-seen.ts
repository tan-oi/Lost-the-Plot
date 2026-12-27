/** Runs `start` when the element comes on the screen, and stops it when it leaves. */
export function whileSeen(element: Element, start: () => () => void) {
  let stop: (() => void) | null = null;
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    stop?.();
    stop = isIntersecting ? start() : null;
  });
  observer.observe(element);

  return function forget() {
    observer.disconnect();
    stop?.();
  };
}
