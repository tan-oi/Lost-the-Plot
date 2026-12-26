import type { ComponentProps } from "react";

const shape = "min-h-11 rounded-full px-5 font-semibold disabled:opacity-50";
const focus =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const colours = {
  white: "bg-white text-indigo-950",
  yellow: "bg-amber-300 text-indigo-950 hover:bg-amber-200",
  faint: "bg-white/10 hover:bg-white/20",
};

type Props = ComponentProps<"button"> & { colour: keyof typeof colours };

export function Button({ colour, className = "", ...rest }: Props) {
  return <button className={`${shape} ${focus} ${colours[colour]} ${className}`} {...rest} />;
}
