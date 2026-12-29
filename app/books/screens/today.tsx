import { dayOf, type Book } from "@/books/book";
import { wordsOf } from "@/voice/turns";
import { touch } from "../ink/places";
import {
  App,
  useDrawing,
  useHasConnectionBroken,
  useOpenBook,
  useStatus,
} from "../machine/app-context";
import { LinkButton, Pill } from "../parts/buttons";
import { Drawings } from "../parts/drawings";
import { InkWords, RetoldWords } from "../parts/ink-words";
import { OrbScreen } from "../parts/orb-screen";
import { TypeWords } from "./type-words";

/** Today's page of a book: they talk or type, then the clip gets made, then it is ready. */
export function Today() {
  const book = useOpenBook();
  const status = useStatus(book);
  const isTalking = App.useSelector((state) => state.matches({ today: "talking" }));
  const isTyping = App.useSelector((state) => state.matches({ today: "typing" }));

  if (isTalking) return <Talking day={dayOf(book)} />;
  if (isTyping) return <TypeWords day={dayOf(book)} />;
  if (status === "processing") return <Processing book={book} />;
  if (status === "failed") return <Failed book={book} />;
  if (status === "ready") return <Ready book={book} />;
  return <Ask book={book} />;
}

function Ask({ book }: { book: Book }) {
  const app = App.useActorRef();
  const problem = App.useSelector(({ context }) => context.note);
  const talk = () => app.send({ type: "TALK" });

  return (
    <OrbScreen
      name="Record"
      title={`Day ${dayOf(book)}`}
      subtitle="What happened today?"
      note={problem}
      orb={{ label: "Start talking", onPress: talk }}
    >
      <Pill onClick={talk}>Start talking</Pill>
      <LinkButton onClick={() => app.send({ type: "TYPE" })}>Type instead</LinkButton>
    </OrbScreen>
  );
}

/**
 * Sarvam picks the look on day one. If that film fails, they can try the other look.
 * After the first clip there is no button, because one book has one look.
 */
function LookButton({ book }: { book: Book }) {
  const app = App.useActorRef();
  if (!book.style || book.clips.length > 0) return null;
  return (
    <LinkButton onClick={() => app.send({ type: "CHANGE_STYLE" })}>
      Look: {book.style === "color" ? "flat" : "cut paper"}
    </LinkButton>
  );
}

function Talking({ day }: { day: number }) {
  const app = App.useActorRef();
  const turns = App.useSelector(({ context }) => context.turns);
  const step = App.useSelector(readStep);
  const done = () => app.send({ type: "DONE_TALKING" });

  return (
    <OrbScreen
      name="Record"
      title={`Day ${day}`}
      subtitle={step.title}
      words={<InkWords text={wordsOf(turns)} />}
      note={step.note}
      orb={{ label: "I’m done", onPress: done }}
    >
      <Pill onClick={done} disabled={!step.canStop} className="disabled:opacity-40">
        I’m done
      </Pill>
    </OrbScreen>
  );
}

const steps = {
  opening: { title: "One moment", note: "Getting the mic ready.", canStop: false },
  listening: {
    title: "Listening",
    note: "Say it your way. Any language works. You have a minute.",
    canStop: true,
  },
  almostOver: { title: "Listening", note: "Ten seconds left.", canStop: true },
  finishing: { title: "Got it", note: "Cleaning up your words.", canStop: false },
};

function readStep(state: ReturnType<ReturnType<typeof App.useActorRef>["getSnapshot"]>) {
  const names = Object.keys(steps) as (keyof typeof steps)[];
  const name = names.find((step) => state.matches({ today: { talking: step } }));
  return steps[name ?? "opening"];
}

function Processing({ book }: { book: Book }) {
  const app = App.useActorRef();
  const { ready, waiting } = useDrawing(book);
  const hasDrawings = Object.keys(ready).length > 0;
  return (
    <OrbScreen
      name="Making your clip"
      title={`Day ${dayOf(book)}`}
      subtitle={waiting.length > 0 ? `Drawing the ${waiting[0]}` : "Making your clip"}
      words={
        hasDrawings ? <Drawings shapes={ready} /> : <RetoldWords words={book.next?.words ?? ""} />
      }
      note="We’re building your film from scratch, in your words and your language. That takes 3 to 4 minutes. We know that’s a long wait, so we saved you a seat. Just keep this page open."
    >
      <Pill onClick={() => app.send({ type: "SEE_DEMOS" })}>Watch films while you wait</Pill>
      <LinkButton onClick={() => app.send({ type: "BACK_HOME" })}>Back to your books</LinkButton>
    </OrbScreen>
  );
}

function Failed({ book }: { book: Book }) {
  const app = App.useActorRef();
  const hasConnectionBroken = useHasConnectionBroken(book);
  return (
    <OrbScreen
      name="Your words are waiting"
      title={`Day ${dayOf(book)}`}
      subtitle={hasConnectionBroken ? "Your internet broke" : "The clip isn’t made yet"}
      note={
        hasConnectionBroken
          ? "So we couldn’t finish your film. Your words are safe. Press the button to try again."
          : "It didn’t work this time. Your words are safe."
      }
    >
      <Pill onClick={() => app.send({ type: "TRY_AGAIN" })}>Try again</Pill>
      <div>
        <LinkButton onClick={() => app.send({ type: "START_OVER" })}>Say it again</LinkButton>
        <LookButton book={book} />
      </div>
    </OrbScreen>
  );
}

function Ready({ book }: { book: Book }) {
  const app = App.useActorRef();
  const watch = () => app.send({ type: "WATCH_TODAY" });
  return (
    <OrbScreen
      name="Your clip is ready"
      title={`Day ${dayOf(book)}`}
      subtitle="It’s ready"
      note="Made from what you said."
      orb={{ label: "Watch it", onPress: watch }}
    >
      <Pill
        onClick={(event) => {
          touch(event.currentTarget);
          watch();
        }}
      >
        Watch it
      </Pill>
    </OrbScreen>
  );
}
