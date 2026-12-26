"use client";

import { useState } from "react";
import { Button } from "@/app/engine/button";
import { openFilm, type Film, type KitName } from "@/engine";
import { FilmView } from "./film-view";

const styles: Record<KitName, string> = { color: "Cartoon", paper: "Paper cut-outs" };

// story → our API → the agent's JSON → a film you can watch
export function FilmMaker({ story }: { story: string }) {
  const [kit, setKit] = useState<KitName>("color");
  const [film, setFilm] = useState<Film | null>(null);
  const [filmNumber, setFilmNumber] = useState(0);
  const [isMaking, setIsMaking] = useState(false);
  const [problem, setProblem] = useState("");

  async function make() {
    setIsMaking(true);
    setProblem("");
    setFilm(null);
    try {
      const response = await fetch("/api/film", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: story, kit }),
      });
      const answer = await response.json();
      if (!response.ok) throw new Error(answer.problem);
      setFilm(await openFilm(kit, answer.film));
      setFilmNumber((number) => number + 1);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
    setIsMaking(false);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Button colour="yellow" disabled={isMaking || !story.trim()} onClick={make}>
          {isMaking ? "Making your film" : "Make my film"}
        </Button>
        <label className="flex items-center gap-2">
          Style
          <select
            value={kit}
            disabled={isMaking}
            onChange={(event) => setKit(event.target.value as KitName)}
            className="min-h-11 rounded-lg bg-white/10 px-3"
          >
            {Object.entries(styles).map(([name, label]) => (
              <option key={name} value={name} className="text-black">
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {problem && <p role="alert">{problem}</p>}
      {film && <FilmView key={filmNumber} film={film} />}
    </div>
  );
}
