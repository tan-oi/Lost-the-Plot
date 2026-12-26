// Puts a file into the person's downloads.
export function download(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  // The browser needs a moment to read the file before we clean up.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
