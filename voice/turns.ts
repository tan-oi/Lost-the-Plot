import type { DictateMessage } from "./dictate";

// Sarvam cuts long speech into turns, and keeps correcting the last ones.
// So we keep every turn in its own place, and join them when we need the text.

export type Turns = string[];
type TextMessage = Extract<DictateMessage, { kind: "text" }>;

export function putTurn(turns: Turns, { turn, text }: TextMessage): Turns {
  const changed = [...turns];
  changed[turn] = text.trim();
  return changed;
}

export const wordsOf = (turns: Turns) => turns.filter(Boolean).join(" ");
