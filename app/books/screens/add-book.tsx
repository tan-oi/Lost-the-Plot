import { useState, type ComponentProps, type SubmitEvent } from "react";
import { App } from "../machine/app-context";
import { Cover } from "../parts/book-3d";
import { BackButton, Pill } from "../parts/buttons";
import { Screen } from "../parts/screen";

/** They type a name, and it appears on the cover. */
export function AddBook() {
  const app = App.useActorRef();
  const [title, setTitle] = useState("");

  function add(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const author = String(new FormData(event.currentTarget).get("author")).trim();
    if (title.trim()) app.send({ type: "ADD_BOOK", title: title.trim(), author });
  }

  return (
    <Screen name="Add a book" className="px-edge">
      <BackButton onClick={() => app.send({ type: "BACK" })} />
      <form
        autoComplete="off"
        onSubmit={add}
        className="m-auto grid h-full w-full max-w-98 content-center justify-items-center gap-3 pt-17 pb-6"
      >
        <h1 className="text-[clamp(28px,3vw,36px)] tracking-[-0.035em] whitespace-nowrap">
          What are you reading?
        </h1>
        <Cover
          book={{ title, colour: "", clips: [] }}
          className="mt-3.5 aspect-168/248 w-[min(150px,24vh)] rounded-[3px_8px_8px_3px]"
        />
        <Field
          label="Name of the book"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={60}
          required
          autoFocus
        />
        <Field label="Who wrote it, if you know" name="author" maxLength={50} />
        <p className="text-center text-[15px] text-balance text-soft">
          The right title and author help us make better videos.
        </p>
        <Pill className="w-full">Add this book</Pill>
      </form>
    </Screen>
  );
}

function Field({ label, ...rest }: ComponentProps<"input"> & { label: string }) {
  return (
    <input
      aria-label={label}
      placeholder={label}
      className="h-14 w-full rounded-[28px] bg-chip px-6 text-[17px] outline-none select-text placeholder:text-soft focus-visible:outline-2 focus-visible:outline-ink"
      {...rest}
    />
  );
}
