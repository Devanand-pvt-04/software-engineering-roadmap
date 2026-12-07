// Bringing notes in: Markdown files, a zipped folder (e.g. an Obsidian vault, images included), or a
// backup made on the Notes page. Heavy parsers load only when an import starts.
import { setEntries } from "../store";
import { putImage, saveImage } from "./assets";
import { createNote } from "./use-notes";

export async function importFiles(files: File[]): Promise<{ made: number; restored: number }> {
  const [{ unzipSync, strFromU8 }, { isBackup, parseMarkdownFile }] = await Promise.all([import("fflate"), import("./export")]);
  let made = 0;
  let restored = 0;
  for (const file of files) {
    if (/\.json$/i.test(file.name)) {
      let data: unknown;
      try {
        data = JSON.parse(await file.text());
      } catch {
        throw new Error(`${file.name} isn't valid JSON`);
      }
      if (!isBackup(data)) throw new Error(`${file.name} isn't a notes backup`);
      setEntries(Object.entries(data.entries).map(([key, e]) => ({ key, v: e.v, t: e.t })));
      for (const [id, url] of Object.entries(data.images)) if (url) await putImage(id, url);
      restored += Object.keys(data.entries).filter((k) => k.startsWith("nb:")).length;
    } else if (/\.zip$/i.test(file.name)) {
      const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
      const imgs = new Map<string, string>();
      for (const [path, bytes] of Object.entries(zip)) {
        if (!/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(path)) continue;
        const type = path.endsWith(".svg") ? "image/svg+xml" : `image/${path.split(".").pop()!.toLowerCase().replace("jpg", "jpeg")}`;
        imgs.set(path.split("/").pop()!, await saveImage(new Blob([bytes as BlobPart], { type })));
      }
      for (const [path, bytes] of Object.entries(zip)) {
        if (!/\.(md|markdown|txt)$/i.test(path) || path.includes("__MACOSX")) continue;
        const p = parseMarkdownFile(path.split("/").pop()!, strFromU8(bytes));
        const body = p.body
          .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (all, alt, src) => {
            const id = imgs.get(decodeURIComponent(src).split("/").pop()!);
            return id ? `![${alt}](asset:${id})` : all;
          })
          .replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, (all, src) => {
            const id = imgs.get(src.split("/").pop()!);
            return id ? `![${src}](asset:${id})` : all;
          });
        createNote({ ...p, body });
        made++;
      }
    } else {
      createNote(parseMarkdownFile(file.name, await file.text()));
      made++;
    }
  }
  return { made, restored };
}
