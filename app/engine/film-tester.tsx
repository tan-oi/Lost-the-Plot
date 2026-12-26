"use client";

import { useEffect, useRef, useState } from "react";
import { kitNames, openFilm, saveMp4, type Film, type KitName } from "@/engine";
import { Button } from "./button";
import { download } from "./download";
import { Player } from "./player";

// The page at /engine. Put JSON in, watch the film, save it as a video.

type Sample = { title: string; json: string };

declare global {
  // backstage/scripts/film.mjs uses this to make a film without pressing buttons.
  var filmEngine: { openFilm: typeof openFilm; saveMp4: typeof saveMp4 } | undefined;
}

export function FilmTester({ samples }: { samples: Record<KitName, Sample[]> }) {
  const [kitName, setKitName] = useState<KitName>("color");
  const [json, setJson] = useState(samples.color[0].json);
  const [film, setFilm] = useState<Film | null>(null);
  const [filmNumber, setFilmNumber] = useState(0);
  const [status, setStatus] = useState<"opening" | "ready" | "saving">("opening");
  const [message, setMessage] = useState("Getting the film ready");
  const lastRequest = useRef(0);

  // JSON → film
  async function open(kit: KitName, filmJson: string) {
    // If you open two films quickly, only the last one counts.
    const request = ++lastRequest.current;
    const isOld = () => request !== lastRequest.current;

    setStatus("opening");
    setMessage("Getting the film ready");
    try {
      const newFilm = await openFilm(kit, filmJson);
      if (isOld()) return;
      setFilm(newFilm);
      setFilmNumber(request);
      setMessage(`${newFilm.title}, ${newFilm.seconds.toFixed(1)} seconds`);
    } catch (error) {
      if (isOld()) return;
      setFilm(null);
      setMessage(`This list did not work: ${textOf(error)}`);
    }
    setStatus("ready");
  }

  // film → MP4 file in your downloads
  async function save() {
    if (!film) return;
    setStatus("saving");
    try {
      const video = await saveMp4(film, {
        onProgress: (part) => setMessage(`Making the video: ${Math.round(part * 100)}%`),
      });
      download(video, `${film.title}.mp4`);
      setMessage("The video is in your downloads.");
    } catch (error) {
      setMessage(`The video did not work: ${textOf(error)}`);
    }
    setStatus("ready");
  }

  // When the page opens, show the first sample.
  useEffect(() => {
    globalThis.filmEngine = { openFilm, saveMp4 };
    const requests = lastRequest;
    // The film needs a real canvas, so it can only be opened here, in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void open("color", samples.color[0].json);
    return () => {
      requests.current++;
    };
  }, [samples]);

  function openSample(kit: KitName, sample: Sample) {
    setKitName(kit);
    setJson(sample.json);
    void open(kit, sample.json);
  }

  const isSaving = status === "saving";
  const isReady = status === "ready";

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 text-white">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold">Film engine</h1>
        <label className="flex items-center gap-2">
          Kit
          <select
            value={kitName}
            disabled={isSaving}
            onChange={(event) => {
              // Every kit has its own kind of list, so start with one of its samples.
              const kit = event.target.value as KitName;
              openSample(kit, samples[kit][0]);
            }}
            className="min-h-11 rounded-lg bg-white/10 px-3"
          >
            {kitNames.map((name) => (
              <option key={name} className="text-black">
                {name}
              </option>
            ))}
          </select>
        </label>
        {samples[kitName].map((sample) => (
          <Button
            key={sample.title}
            colour="faint"
            disabled={isSaving}
            onClick={() => openSample(kitName, sample)}
          >
            {sample.title}
          </Button>
        ))}
      </div>

      {film ? (
        // A new number makes a fresh player, so every film starts from the beginning.
        <Player key={filmNumber} film={film} locked={!isReady} />
      ) : (
        <div className="aspect-video rounded-xl bg-black/40" />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <p role="status" className="mr-auto">
          {message}
        </p>
        <Button colour="yellow" disabled={!film || !isReady} onClick={save}>
          Save as MP4
        </Button>
      </div>

      {film && film.problems.length > 0 && (
        <ul className="list-disc rounded-xl bg-white/10 py-3 pl-8 pr-4">
          {film.problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}

      <label className="grid gap-2">
        The list (JSON)
        <textarea
          value={json}
          onChange={(event) => setJson(event.target.value)}
          spellCheck={false}
          className="h-96 rounded-xl bg-black/40 p-4 font-mono text-sm"
        />
      </label>
      <Button
        colour="white"
        className="justify-self-start"
        disabled={isSaving}
        onClick={() => open(kitName, json)}
      >
        Use this list
      </Button>
    </main>
  );
}

function textOf(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
