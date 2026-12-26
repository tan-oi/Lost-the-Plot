import { dictate } from "@/voice/dictate";
import { upgrade } from "@/voice/upgrade";

export const GET = (request: Request) => upgrade(request, dictate);
