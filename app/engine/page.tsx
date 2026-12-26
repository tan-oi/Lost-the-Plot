import type { Metadata } from "next";
import eightyDays from "@/backstage/samples/color/80-days.json";
import kabuliwala from "@/backstage/samples/color/kabuliwala.json";
import theKey from "@/backstage/samples/color/key.json";
import whyWeSleep from "@/backstage/samples/color/why-we-sleep.json";
import { FilmTester } from "./film-tester";

export const metadata: Metadata = { title: "Film engine" };

const samples = [kabuliwala, eightyDays, whyWeSleep, theKey].map((film) => ({
  title: film.title,
  json: JSON.stringify(film, null, 2),
}));

export default function EnginePage() {
  return <FilmTester samples={samples} />;
}
