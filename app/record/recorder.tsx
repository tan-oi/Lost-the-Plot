//temp
"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/engine/button";
import type { DictateMessage } from "@/voice/dictate";
import { listen } from "@/voice/listen";
import { FilmMaker } from "./film-maker";

const longestTalk = 60;

// Already in the box, so we can make a film without speaking.
const exampleStory =
  "so there's this old fisherman in Cuba, and he hasn't caught a single fish in 84 days. everyone thinks he's unlucky, only this one boy still believes in him. so one morning he rows his boat really far out, all alone. and then he hooks this huge fish, like bigger than his boat. it pulls him for three days, his hands are bleeding, but he won't let go. he finally gets it and ties it to the boat, but then the sharks come and they eat everything. he comes home with just the bones. and the boy sees his hands and starts crying, and he says he'll fish with him again.";

type Turn = { text: string; finished: boolean };
type Status = "ready" | "opening" | "listening" | "finishing";
type Listener = Awaited<ReturnType<typeof listen>>;

export function Recorder() {
  const [status, setStatus] = useState<Status>("ready");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [story, setStory] = useState(exampleStory);
  const [english, setEnglish] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(longestTalk);
  const [problem, setProblem] = useState("");
  const listener = useRef<Listener | null>(null);
  const isGone = useRef(false);

  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      listener.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (status !== "listening") return;
    const end = Date.now() + longestTalk * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) stop();
    }, 200);
    return () => clearInterval(timer);
  }, [status]);

  async function start() {
    setStatus("opening");
    setProblem("");
    setTurns([]);
    setEnglish("");
    setSecondsLeft(longestTalk);

    const heard: Turn[] = [];

    function onMessage(message: DictateMessage) {
      if (message.kind === "text") {
        heard[message.turn] = { text: message.text, finished: message.finished };
        setTurns(heard.filter(Boolean));
        return;
      }
      setStory((before) => joinTurns(heard) || before); // heard nothing? keep the old words
      setStatus("ready");
      if (message.kind === "problem") setProblem(message.message);
    }

    try {
      const newListener = await listen(onMessage);
      if (isGone.current) return newListener.cancel();
      listener.current = newListener;
      setStatus("listening");
    } catch (error) {
      setProblem(explain(error));
      setStatus("ready");
    }
  }

  function stop() {
    setStatus("finishing");
    void listener.current?.stop();
  }

  async function translateStory() {
    setIsTranslating(true);
    setProblem("");
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: story }),
      });
      const answer = await response.json();
      if (!response.ok) throw new Error(answer.problem);
      setEnglish(answer.english);
    } catch (error) {
      setProblem(explain(error));
    }
    setIsTranslating(false);
  }

  const isListening = status === "listening";

  return (
    <main className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-12">
      <h1 className="text-3xl font-bold">What did you read today?</h1>

      <div className="flex flex-wrap items-center gap-4">
        {isListening ? (
          <Button colour="white" onClick={stop}>
            Stop
          </Button>
        ) : (
          <Button colour="yellow" disabled={status !== "ready" || isTranslating} onClick={start}>
            {turns.length > 0 ? "Record again" : "Record"}
          </Button>
        )}
        <p role="status">{statusText[status]}</p>
        {isListening && <p className="ml-auto text-2xl tabular-nums">{secondsLeft}</p>}
      </div>

      {problem && (
        <p role="alert" className="rounded-xl bg-white/10 p-4">
          {problem}
        </p>
      )}

      {status === "ready" ? (
        <>
          <label className="grid gap-2">
            Your words. Type here, or press Record and speak.
            <textarea
              value={story}
              readOnly={isTranslating}
              onChange={(event) => {
                setStory(event.target.value);
                setEnglish(""); // the old translation no longer fits
              }}
              className="h-64 rounded-xl bg-black/40 p-4 text-lg"
            />
          </label>
          <Button
            colour="white"
            className="justify-self-start"
            disabled={isTranslating || !story.trim()}
            onClick={translateStory}
          >
            {isTranslating ? "Translating" : "Translate to English"}
          </Button>
          {english && <p className="rounded-xl bg-white/10 p-4 text-lg">{english}</p>}
          <FilmMaker story={story} />
        </>
      ) : (
        <div className="min-h-64 rounded-xl bg-black/40 p-4 text-lg">
          {turns.map((turn, index) => (
            <span key={index} className={turn.finished ? "" : "opacity-70"}>
              {turn.text}{" "}
            </span>
          ))}
        </div>
      )}
    </main>
  );
}

const statusText: Record<Status, string> = {
  ready: "You have up to 60 seconds.",
  opening: "Getting ready, wait a moment",
  listening: "Speak now",
  finishing: "Cleaning up your words",
};

function joinTurns(turns: Turn[]) {
  return turns
    .map((turn) => turn?.text.trim())
    .filter(Boolean)
    .join(" ");
}

function explain(error: unknown) {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "The browser did not allow the microphone. Allow it for this page, then try again.";
  }
  if (error instanceof DOMException && error.name === "NotFoundError") {
    return "No microphone was found.";
  }
  return error instanceof Error ? error.message : String(error);
}
