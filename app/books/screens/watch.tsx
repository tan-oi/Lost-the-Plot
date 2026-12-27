import { App } from "../machine/app-context";
import { Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";

/** The film fills the screen. The ink canvas draws it, so here are only the buttons. */
export function Watch() {
  const app = App.useActorRef();
  const percent = App.useSelector(({ context }) => context.percent);
  const isPlaying = App.useSelector((state) => state.matches({ watching: "playing" }));
  const isSaving = App.useSelector((state) => state.matches({ watching: "saving" }));
  const isBroken = App.useSelector((state) => state.matches({ watching: "broken" }));

  // At the top, because the film writes its own words at the bottom.
  return (
    <Screen
      name="Film"
      className="z-30 flex items-start justify-between gap-3 px-edge pt-[max(20px,env(safe-area-inset-top))] text-white"
    >
      <Pill size="small" look="mainOnFilm" onClick={() => app.send({ type: "CLOSE" })}>
        Close
      </Pill>
      {isPlaying ? (
        <Pill size="small" look="secondOnFilm" onClick={() => app.send({ type: "SAVE_VIDEO" })}>
          Save video
        </Pill>
      ) : (
        <p role="status" className="py-[11px] font-medium">
          {isSaving && `Saving the video, ${percent}%`}
          {isBroken && "That didn’t work. Close it and try again."}
        </p>
      )}
    </Screen>
  );
}
