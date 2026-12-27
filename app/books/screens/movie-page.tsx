import { many } from "@/books/texts";
import { App, useOpenBook } from "../machine/app-context";
import { Pill } from "../parts/buttons";
import { RetoldWords } from "../parts/ink-words";
import { OrbScreen } from "../parts/orb-screen";

/** All days of a finished book become one film. */
export function MoviePage() {
  const app = App.useActorRef();
  const book = useOpenBook();
  const isReady = App.useSelector((state) => state.matches({ movie: "ready" }));
  const isStuck = App.useSelector((state) => state.matches({ movie: "stuck" }));
  const watch = () => app.send({ type: "WATCH_MOVIE" });

  if (isReady) {
    return (
      <OrbScreen
        name="Your movie"
        title="Your movie is ready"
        note={`${many(book.clips.length, "day")}, one film.`}
        orb={{ label: "Watch it", onPress: watch }}
      >
        <Pill onClick={watch}>Watch it</Pill>
      </OrbScreen>
    );
  }
  if (isStuck) {
    return (
      <OrbScreen
        name="Your movie"
        title="The movie isn’t made yet"
        note="It didn’t work this time."
      >
        <Pill onClick={() => app.send({ type: "MAKE_MOVIE" })}>Try again</Pill>
      </OrbScreen>
    );
  }
  return (
    <OrbScreen
      name="Your movie"
      title="Making the movie"
      words={<RetoldWords words={book.clips.map((clip) => clip.words).join(" ")} />}
      note="Putting your days together. This takes a few seconds."
    >
      <Pill look="second" onClick={() => app.send({ type: "BACK_HOME" })}>
        Back to your books
      </Pill>
    </OrbScreen>
  );
}
