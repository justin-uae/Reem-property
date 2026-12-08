// Runs after build. Next.js names each page's prefetch files like
// __next.towers.$d$slug.__PAGE__.txt, which is what the browser requests, but on
// Windows the export writes them as folders: __next.towers/$d$slug/__PAGE__.txt.
// This moves them to the flat names so prefetching and fast page changes work.
// On Linux and macOS the files are already flat and nothing changes.
import { readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

// Tests export into their own folder (see next.config.ts).
const out = process.env.NEXT_DIST_DIR || "out";
let moved = 0;

function filesIn(dir, prefix = []) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(path.join(dir, e.name), [...prefix, e.name]) : [[...prefix, e.name]],
  );
}

(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const parts of filesIn(full)) {
        renameSync(path.join(full, ...parts), path.join(dir, [e.name, ...parts].join(".")));
        moved++;
      }
      rmSync(full, { recursive: true });
    } else walk(full);
  }
})(out);

console.log(`Prefetch files: ${moved} renamed to flat names`);
