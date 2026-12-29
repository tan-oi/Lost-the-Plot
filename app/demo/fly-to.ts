/**
 * Moves the table under the camera, until one card fills the box. It also follows a new window size.
 * Gives a function that goes back up, so they see the whole table again.
 */
export function flyTo(table: HTMLElement, card: HTMLElement, box: HTMLElement) {
  function aim() {
    const { left, top, width, height } = box.getBoundingClientRect();
    // The offsets are the places on the table itself. The camera does not change them.
    const zoom = Math.min(width / card.offsetWidth, height / card.offsetHeight);
    const x = left + width / 2 - table.offsetLeft;
    const y = top + height / 2 - table.offsetTop;
    const cardX = (card.offsetLeft + card.offsetWidth / 2) * zoom;
    const cardY = (card.offsetTop + card.offsetHeight / 2) * zoom;
    table.style.transform = `translate(${x - cardX}px, ${y - cardY}px) scale(${zoom})`;
  }

  const observer = new ResizeObserver(aim);
  observer.observe(box);
  observer.observe(table);
  return function goBackUp() {
    observer.disconnect();
    table.style.transform = "";
  };
}
