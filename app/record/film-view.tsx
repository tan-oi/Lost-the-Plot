"use client";

import { useState } from "react";
import { Button } from "@/app/engine/button";
import { download } from "@/app/engine/download";
import { Player } from "@/app/engine/player";
import { saveMp4, type Film } from "@/engine";

// Shows a finished film, with a button to download it as a video.
export function FilmView({ film }: { film: Film }) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setIsSaving(true);
    setMessage("");
    try {
      const video = await saveMp4(film, {
        onProgress: (part) => setMessage(`Making the video: ${Math.round(part * 100)}%`),
      });
      download(video, `${film.title}.mp4`);
      setMessage("The video is in your downloads.");
    } catch (error) {
      setMessage(
        `The video did not work: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    setIsSaving(false);
  }

  return (
    <div className="grid gap-4">
      <Player film={film} locked={isSaving} />
      <div className="flex flex-wrap items-center gap-4">
        <Button colour="white" disabled={isSaving} onClick={save}>
          Download
        </Button>
        <p role="status">{message}</p>
      </div>
    </div>
  );
}
