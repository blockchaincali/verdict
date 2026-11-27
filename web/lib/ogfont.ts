import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Static Bricolage Grotesque files for the share-card renderer (it can't read woff2).
export async function ogFonts() {
  const [w700, w800] = await Promise.all([
    readFile(join(process.cwd(), "assets/bricolage-grotesque-latin-700-normal.woff")),
    readFile(join(process.cwd(), "assets/bricolage-grotesque-latin-800-normal.woff")),
  ]);
  return [
    { name: "Bricolage", data: w700, weight: 700 as const, style: "normal" as const },
    { name: "Bricolage", data: w800, weight: 800 as const, style: "normal" as const },
  ];
}
