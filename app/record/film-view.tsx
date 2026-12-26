"use client";

import { Player } from "@/app/engine/player";
import type { Film } from "@/engine";

// Shows a finished film.
export function FilmView({ film }: { film: Film }) {
  return <Player film={film} locked={false} />;
}
