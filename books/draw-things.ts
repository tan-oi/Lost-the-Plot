import type { Shapes } from "@/engine";
import { askServer, ConnectionBroke } from "./ask-server";

// Gets the drawings for one film. Every drawing is its own request to our server,
// so a slow one can't hold back the others. If one fails, it is left out, and the film uses a sticker.

export type Thing = { name: string; line: string };
/** What people see while they wait. */
export type DrawingNews = { ready: Shapes; waiting: string[] };

const longestWait = 125_000; // milliseconds. Our server stops a drawing after 120 seconds.
const togetherWhenBusy = 3;
const restWhenBusy = 10_000;
const mostTimesBusy = 4;

export async function drawThings(things: Thing[], have: Shapes, tell: (news: DrawingNews) => void) {
  const isNew = ({ name }: Thing) => !Object.hasOwn(have, name);
  const known = things.filter((thing) => !isNew(thing)).map(({ name }) => [name, have[name]]);

  const ready: Shapes = Object.fromEntries(known);
  const waiting = new Set(things.filter(isNew).map(({ name }) => name));
  const tellNews = () => tell({ ready: { ...ready }, waiting: [...waiting] });

  tellNews();
  await drawTogether(things.filter(isNew), (name, shapes) => {
    waiting.delete(name);
    if (shapes) ready[name] = shapes;
    tellNews();
  });
  return ready;
}

/** One worker for each thing. When Sarvam is busy, only 3 workers stay, and they do the rest. */
async function drawTogether(things: Thing[], onDone: (name: string, shapes: string) => void) {
  const jobs = things.map((thing) => ({ thing, timesBusy: 0 }));
  let workers = jobs.length;
  let mostWorkers = jobs.length;

  async function work() {
    while (jobs.length > 0 && workers <= mostWorkers) {
      const job = jobs.shift()!;
      const { shapes, isBusy } = await askForDrawing(job.thing);
      if (isBusy) {
        mostWorkers = togetherWhenBusy;
        job.timesBusy++;
      }
      if (!isBusy || job.timesBusy === mostTimesBusy) {
        onDone(job.thing.name, shapes);
        continue;
      }
      jobs.push(job);
      if (workers <= mostWorkers) await new Promise((done) => setTimeout(done, restWhenBusy));
    }
    workers--;
  }
  await Promise.all(things.map(work));
}

/** No shapes means that it failed. A film also works without a drawing, but not without internet. */
async function askForDrawing(thing: Thing) {
  try {
    const { ok, status, answer } = await askServer({
      path: "/api/drawing",
      body: thing,
      name: `drawing "${thing.name}"`,
      longestWait,
    });
    return { shapes: ok ? String(answer.shapes) : "", isBusy: status === 429 };
  } catch (error) {
    if (error instanceof ConnectionBroke) throw error;
    return { shapes: "", isBusy: false };
  }
}
