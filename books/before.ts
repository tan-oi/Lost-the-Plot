import type { KitName } from "@/engine";
import { styleOf, type Clip } from "./book";

// What the days before tell today's film: who is in the book, how they look, and what happened.

export type People = Record<string, Record<string, unknown>>;
export type Before = {
  people: People;
  /** The last day we saw each of them. Day 1 is the first day. */
  lastSeen: Record<string, number>;
  /** Everything until now, in a few sentences. */
  story: string;
  /** What they said, day by day. */
  days: string[];
  /** What they forgot or didn't know yet, and no later day has answered. */
  questions: string[];
  /** The names of the things that already have their own drawing. */
  drawn: string[];
};

export const nothingBefore: Before = {
  people: {},
  lastSeen: {},
  story: "",
  days: [],
  questions: [],
  drawn: [],
};

const longestStory = 4000;

/** The two looks describe people in different ways. So we only keep people from the same look. */
export const whatHappenedIn = (clips: Clip[], style: KitName): Before => ({
  people: peopleIn(clips.filter((clip) => styleOf(clip) === style)),
  lastSeen: lastSeenIn(clips),
  story: storyOf(clips),
  days: clips.map((clip) => clip.words),
  questions: openQuestionsIn(clips),
  drawn: [...new Set(clips.flatMap((clip) => Object.keys(filmOf(clip).drawn ?? {})))],
});

type SavedFilm = {
  cast?: People;
  notes?: { story?: string };
  forgot?: string[];
  answered?: string[];
  drawn?: Record<string, string>;
};
const filmOf = (clip: Clip) => clip.film as SavedFilm;

/** Everybody, once. "Santiago" and "santiago" are the same person, and the newest look counts. */
const peopleIn = (clips: Clip[]): People =>
  Object.fromEntries(
    clips
      .flatMap((clip) => Object.entries(filmOf(clip).cast ?? {}))
      .map(([who, look]) => [plain(who), look]),
  );

const lastSeenIn = (clips: Clip[]) =>
  Object.fromEntries(
    clips.flatMap((clip, i) =>
      Object.keys(filmOf(clip).cast ?? {}).map((who) => [plain(who), i + 1]),
    ),
  );

/** Day by day: new questions come in, and answered ones go out. */
const openQuestionsIn = (clips: Clip[]) =>
  clips.reduce<string[]>((open, clip) => {
    const { forgot = [], answered = [] } = filmOf(clip);
    const done = [...answered, ...forgot].map(plain);
    return [...open.filter((question) => !done.includes(plain(question))), ...forgot];
  }, []);

const plain = (text: string) => text.trim().toLowerCase();

/** Every film tells the whole story so far. For days without one, we use what the person said. */
const storyOf = (clips: Clip[]) =>
  clips
    .reduce((story, clip) => filmOf(clip).notes?.story ?? `${story}\n${clip.words}`, "")
    .trim()
    .slice(-longestStory);
