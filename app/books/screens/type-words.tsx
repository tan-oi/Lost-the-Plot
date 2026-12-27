import type { SubmitEvent } from "react";
import { App } from "../machine/app-context";
import { BackButton, LinkButton, Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";

const longestText = 1200; // about one minute of talking

/** For people who can't or don't want to talk now. */
export function TypeWords({ day }: { day: number }) {
  const app = App.useActorRef();

  function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const words = new FormData(event.currentTarget).get("words");
    app.send({ type: "SEND_WORDS", words: String(words) });
  }

  return (
    <Screen name="Type what happened" className="px-edge">
      <BackButton onClick={() => app.send({ type: "BACK" })} />
      <form
        onSubmit={send}
        className="m-auto grid h-full w-full max-w-170 content-center justify-items-center gap-3 pt-17 pb-6"
      >
        <h1 className="text-center text-[clamp(27px,3.4vw,46px)] leading-[1.12] tracking-[-0.035em]">
          Day {day}
          <span className="block text-soft">What happened today?</span>
        </h1>
        <textarea
          name="words"
          required
          autoFocus
          maxLength={longestText}
          aria-label="What happened today"
          placeholder="Say it your way, even if it’s wrong."
          className="mt-4 h-[min(38vh,320px)] w-full resize-none rounded-[28px] bg-chip p-6 text-lg leading-normal outline-none select-text placeholder:text-soft focus-visible:outline-2 focus-visible:outline-ink"
        />
        <Pill className="w-full max-w-85">I’m done</Pill>
        <LinkButton type="button" onClick={() => app.send({ type: "TALK" })}>
          Talk instead
        </LinkButton>
      </form>
    </Screen>
  );
}
