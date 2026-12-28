import { download } from "@/app/engine/download";

/** Phones have a menu with WhatsApp, Instagram and the others. On a computer we save the picture. */
export const hasShareMenu = () =>
  matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [emptyFile] }));

const emptyFile = new File([], "picture.jpg", { type: "image/jpeg" });

export async function sendPicture(canvas: HTMLCanvasElement, name: string, message: string) {
  const picture = await toFile(canvas, `${name}.jpg`);
  if (!hasShareMenu()) return download(picture, picture.name);
  try {
    await navigator.share({ files: [picture], text: message });
  } catch (error) {
    // They closed the menu. That is fine.
    if (error instanceof DOMException && error.name === "AbortError") return;
    console.warn("Share:", error);
    download(picture, picture.name);
  }
}

const toFile = (canvas: HTMLCanvasElement, name: string) =>
  new Promise<File>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(new File([blob], name, { type: "image/jpeg" }))
          : reject(new Error("The browser could not make the picture.")),
      "image/jpeg",
      0.92,
    ),
  );
