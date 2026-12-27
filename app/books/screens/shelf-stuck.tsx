import { App } from "../machine/app-context";
import { Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";

/** The browser could not give us the books. */
export function ShelfStuck() {
  const app = App.useActorRef();
  return (
    <Screen
      name="Your books didn’t open"
      className="grid place-content-center justify-items-center gap-4 px-edge text-center"
    >
      <h1 className="text-[clamp(27px,3.4vw,46px)] leading-[1.12] tracking-[-0.035em] text-balance">
        Your books didn’t open.
      </h1>
      <p className="text-soft">We haven’t changed anything. Try again.</p>
      <Pill className="w-[min(300px,78vw)]" onClick={() => app.send({ type: "TRY_AGAIN" })}>
        Try again
      </Pill>
    </Screen>
  );
}
