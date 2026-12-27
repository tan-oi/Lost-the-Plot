import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button">;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-current";

const looks = {
  main: "bg-ink text-white",
  second: "bg-chip text-ink",
  /** These two are for pages with a film behind them. */
  mainOnFilm: "bg-white text-ink",
  secondOnFilm: "bg-[rgb(70_72_84/0.88)] text-white",
};

const sizes = {
  normal: "h-14 rounded-[28px] px-7 text-[17px] [@media(max-height:680px)]:h-[50px]",
  small: "h-[46px] rounded-[23px] px-5",
};

type PillProps = ButtonProps & { look?: keyof typeof looks; size?: keyof typeof sizes };

/** The big round button. */
export function Pill({ look = "main", size = "normal", className = "", ...rest }: PillProps) {
  return (
    <button
      className={`cursor-pointer text-center font-medium whitespace-nowrap transition-transform active:scale-97 motion-reduce:transition-none ${focusRing} ${looks[look]} ${sizes[size]} ${className}`}
      {...rest}
    />
  );
}

/** A small button that looks like a link. */
export function LinkButton({ onFilm = false, ...rest }: ButtonProps & { onFilm?: boolean }) {
  const colours = onFilm ? "text-white decoration-white/55" : "text-soft decoration-line";
  return (
    <button
      className={`h-11 cursor-pointer px-2.5 underline underline-offset-4 ${focusRing} ${colours}`}
      {...rest}
    />
  );
}

export function BackButton({ onFilm = false, ...rest }: ButtonProps & { onFilm?: boolean }) {
  return (
    <button
      className={`absolute top-[max(20px,env(safe-area-inset-top))] left-edge z-2 h-11 cursor-pointer rounded-[22px] px-5 font-medium ${focusRing} ${onFilm ? "bg-white" : "bg-chip"} text-ink`}
      {...rest}
    >
      Back
    </button>
  );
}
