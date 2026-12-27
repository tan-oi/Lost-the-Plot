import type { Metadata } from "next";
import eightyDays from "@/backstage/samples/color/80-days.json";
import hamid from "@/backstage/samples/color/hamid.json";
import kabuliwala from "@/backstage/samples/color/kabuliwala.json";
import theKey from "@/backstage/samples/color/key.json";
import whyWeSleep from "@/backstage/samples/color/why-we-sleep.json";
import paperEightyDays from "@/backstage/samples/paper/80-days.json";
import paperKabuliwala from "@/backstage/samples/paper/kabuliwala.json";
import { TestPage } from "../test-page";
import { FilmTester } from "./film-tester";

export const metadata: Metadata = { title: "Film engine" };

const toSample = (film: { title: string }) => ({
  title: film.title,
  json: JSON.stringify(film, null, 2),
});

const samples = {
  color: [kabuliwala, eightyDays, whyWeSleep, theKey, hamid].map(toSample),
  paper: [paperKabuliwala, paperEightyDays].map(toSample),
};

export default function EnginePage() {
  return (
    <TestPage>
      <FilmTester samples={samples} />
    </TestPage>
  );
}
