/** The line that a film says. The words come one after the other. */
export function Caption({ text }: { text: string }) {
  return (
    <p
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-2 px-[max(20px,5vw)] pb-[calc(100lvh-100svh+clamp(40px,8vh,84px))] text-center text-[clamp(27px,4.3vw,66px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance text-white"
    >
      {text.split(" ").map((word, i) => (
        <span key={`${i} ${text}`}>
          <span
            className="inline-block animate-word motion-reduce:animate-none"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            {word}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}
