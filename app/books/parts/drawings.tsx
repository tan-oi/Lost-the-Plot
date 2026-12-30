import type { Shapes } from "@/engine";

/** The drawings for today's film, each with its name. A new one joins when it is ready. */
export function Drawings({ shapes }: { shapes: Shapes }) {
  return (
    <ul className="absolute inset-x-0 top-1 mx-auto flex max-w-150 justify-center gap-3">
      {Object.entries(shapes).map(([name, drawing]) => (
        <li
          key={name}
          className="max-w-24 min-w-0 flex-1 text-center text-[13px] leading-tight text-soft transition-opacity duration-500 starting:opacity-0"
        >
          {/* Shapes from this browser. There is nothing for next/image to make smaller. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={toPicture(drawing)}
            alt=""
            className="mx-auto mb-1 aspect-square w-full max-w-[min(64px,19cqh)]"
          />
          <span className="line-clamp-2">{name}</span>
        </li>
      ))}
    </ul>
  );
}

// Every drawing is made on a page of 400 by 400. Inside an image, nothing can run.
const toPicture = (drawing: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${drawing}</svg>`,
  )}`;
