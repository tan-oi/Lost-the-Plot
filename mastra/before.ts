import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Before, People } from "@/books/before";
import type { FilmJson } from "./check-film";

// Today's film must fit the days before it. The rules are in before.md.

const mostPeople = 60;

/** It comes from the browser, so we check it first. */
export const beforeShape = z.object({
  people: z
    .record(z.string().max(80), z.record(z.string(), z.unknown()))
    .refine((people) => Object.keys(people).length <= mostPeople)
    .refine((people) => JSON.stringify(people).length <= 30_000),
  story: z.string().max(4000),
  days: z.array(z.string().max(4000)).max(400),
  // A page that was open before we added these does not send them.
  lastSeen: z.record(z.string().max(80), z.number().int()).default({}),
  questions: z.array(z.string().max(300)).max(100).default([]),
  drawn: z.array(z.string().max(200)).max(400).default([]),
});

/** The part of the rules about the days before. On day one there is none. */
export function writeBefore({ people, lastSeen, story, days, questions, drawn }: Before) {
  const names = Object.keys(people);
  if (names.length === 0 && !story) return "";

  const looks = names.map(
    (who) => `- "${who}", day ${lastSeen[who] ?? "?"}: ${JSON.stringify(withoutName(people[who]))}`,
  );
  return readFileSync(join(process.cwd(), "mastra/before.md"), "utf8")
    .replace("{{TODAY}}", String(days.length + 1))
    .replace("{{PEOPLE}}", () => looks.join("\n") || "nobody yet")
    .replace("{{QUESTIONS}}", () => listOf(questions))
    .replace("{{DRAWN}}", () => listOf(drawn))
    .replace("{{STORY}}", () => story || "nothing yet")
    .replace("{{LAST_DAY}}", String(days.length));
}

const listOf = (texts: string[]) => texts.map((text) => `- "${text}"`).join("\n") || "none";

/** The same name is the same person. So whoever we know gets their old look back. */
export function keepLooks(film: FilmJson, people: People): FilmJson {
  if (!film.cast) return film;
  const known = new Map(Object.entries(people).map(([who, look]) => [plain(who), look]));
  const cast = Object.entries(film.cast).map(([who, look]) => {
    const oldLook = known.get(plain(who));
    return [who, oldLook ? { ...withoutName(oldLook), ...nameIn(look) } : look];
  });
  return { ...film, cast: Object.fromEntries(cast) };
}

const plain = (who: string) => who.trim().toLowerCase();

type Look = People[string];

// "name" is what we write on the screen, in the language of that day. It is not a part of the look.
const withoutName = (look: Look): Look => ({ ...look, name: undefined });
const nameIn = (look: Look): Look => (look.name ? { name: look.name } : {});
