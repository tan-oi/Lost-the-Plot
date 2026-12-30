import type { ReactNode } from "react";
import { orbPlace } from "../ink/places";
import { App } from "../machine/app-context";
import { BackButton } from "./buttons";
import { Screen } from "./screen";

type Props = {
  name: string;
  title: string;
  subtitle?: string;
  /** The words above the orb. */
  words?: ReactNode;
  note: string;
  /** What a press on the orb does. Without it, the orb is only to look at. */
  orb?: { label: string; onPress: () => void };
  /** The buttons at the bottom. */
  children: ReactNode;
};

const orbSize =
  "absolute left-1/2 size-[calc(var(--radius)*2)] -translate-1/2 rounded-full top-[calc(var(--said)+(100cqh-var(--said))/2)] [--radius:min(27vw,calc((100cqh-var(--said))*0.44),210px)] [--said:min(44cqh,148px)]";

/** The page with the orb: for recording, and for waiting. The ink canvas draws the orb itself. */
export function OrbScreen({ name, title, subtitle, words, note, orb, children }: Props) {
  const app = App.useActorRef();
  return (
    <Screen
      name={name}
      className="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto_auto] px-edge pt-[calc(max(20px,env(safe-area-inset-top))+60px)] pb-[max(18px,env(safe-area-inset-bottom))]"
    >
      <BackButton onClick={() => app.send({ type: "BACK" })} />
      <h1
        aria-live="polite"
        className="text-center text-[clamp(27px,3.4vw,46px)] leading-[1.12] tracking-[-0.035em]"
      >
        {title}
        {subtitle && <span className="block text-soft">{subtitle}</span>}
      </h1>

      <div className="relative mt-3.5 [container-type:size]">
        {words}
        <button
          ref={orbPlace}
          aria-label={orb?.label}
          disabled={!orb}
          onClick={orb?.onPress}
          className={`${orbSize} enabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8`}
        />
      </div>

      <p
        role="status"
        className="mx-auto min-h-[1.4em] max-w-[36em] text-center text-balance text-soft"
      >
        {note}
      </p>
      <div className="m-auto grid w-full max-w-85 justify-items-center gap-2 pt-5 *:first:w-full [@media(max-height:680px)]:pt-3">
        {children}
      </div>
    </Screen>
  );
}
