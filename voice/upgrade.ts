import type { AddressInfo } from "node:net";
import { upgradeWebSocket } from "@vercel/functions";
import { connection } from "next/server";
import { WebSocketServer, type WebSocket } from "ws";

//function to determine whether to run local or prod

type Talk = (socket: WebSocket) => void | Promise<void>;

const biggestMessage = 64 * 1024;

export async function upgrade(request: Request, talk: Talk) {
  await connection();
  const { pathname, searchParams } = new URL(request.url);

  if (!process.env.VERCEL) {
    return Response.json({ address: await openLocally(pathname, talk) });
  }
  if (!searchParams.has("live")) {
    return Response.json({ address: `${pathname}?live` });
  }
  if (!isOurPage(request)) {
    return new Response("This page may not connect here.", { status: 403 });
  }
  return upgradeWebSocket(talk, { maxPayload: biggestMessage });
}

function isOurPage(request: Request) {
  const origin = request.headers.get("origin");
  return URL.canParse(origin ?? "") && new URL(origin!).host === request.headers.get("host");
}

type LocalServer = { port: Promise<number>; talks: Map<string, Talk> };

const memory = globalThis as typeof globalThis & { localSockets?: LocalServer };

async function openLocally(path: string, talk: Talk) {
  memory.localSockets ??= startLocalServer();
  memory.localSockets.talks.set(path, talk);
  return `ws://127.0.0.1:${await memory.localSockets.port}${path}`;
}

function startLocalServer(): LocalServer {
  const talks = new Map<string, Talk>();
  const server = new WebSocketServer({
    host: "127.0.0.1",
    port: 0,
    maxPayload: biggestMessage,
    verifyClient: ({ origin }: { origin?: string }) =>
      URL.canParse(origin ?? "") && ["localhost", "127.0.0.1"].includes(new URL(origin!).hostname),
  });

  server.on("connection", async (socket, request) => {
    try {
      const talk = talks.get(request.url ?? "");
      if (!talk) throw new Error(`Nothing listens at ${request.url}`);
      await talk(socket);
    } catch (error) {
      console.error(error);
      socket.close(1011, "The server had a problem");
    }
  });

  const port = new Promise<number>((resolve, reject) => {
    server.once("listening", () => resolve((server.address() as AddressInfo).port));
    server.once("error", reject);
  });
  return { port, talks };
}
