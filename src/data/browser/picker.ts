export function pickBrowserFonts(): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".ttf,.otf,.woff,.woff2,.ttc";
    input.multiple = true;
    input.hidden = true;
    document.body.appendChild(input);
    const finish = (files: File[]) => {
      input.remove();
      resolve(files);
    };
    input.addEventListener("change", () => finish(Array.from(input.files ?? [])), { once: true });
    input.addEventListener("cancel", () => finish([]), { once: true });
    input.click();
  });
}

export async function readBrowserFont(file: File): Promise<Uint8Array<ArrayBuffer>> {
  if (file.size > 64 * 1024 * 1024) throw new Error("That file exceeds the 64 MiB font limit");
  return new Uint8Array(await file.arrayBuffer());
}
