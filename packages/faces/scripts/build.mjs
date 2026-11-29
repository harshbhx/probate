// Clean dist, compile with tsc (JS + .d.ts), then write dist/faces.css from the one source of
// truth (FACE_CSS in src/svg.ts), so the stylesheet and the embedded <style> never drift.
// The compiler is found by resolving the `typescript` package from node_modules, so this works the same
// from npm, make or plain `node`, and a missing install fails with an instruction, not "tsc: not found".
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function findTsc() {
  try {
    const pkgPath = createRequire(join(root, "package.json")).resolve("typescript/package.json");
    const bin = JSON.parse(readFileSync(pkgPath, "utf8")).bin;
    return join(dirname(pkgPath), typeof bin === "string" ? bin : bin.tsc);
  } catch {
    console.error("kinfaces: the TypeScript compiler is not installed. Run `npm ci` in the repository root first (or `make setup`).");
    process.exit(1);
  }
}

rmSync(join(root, "dist"), { recursive: true, force: true });
const tsc = spawnSync(process.execPath, [findTsc(), "-p", "."], { stdio: "inherit", cwd: root });
if (tsc.status !== 0) {
  console.error(
    tsc.status === null
      ? "kinfaces: could not run tsc. TypeScript 7 ships a platform package (@typescript/typescript-<os>-<cpu>); if it is missing, run `npm ci` again on this machine."
      : "kinfaces: tsc reported errors (above).",
  );
  process.exit(tsc.status ?? 1);
}
const { FACE_CSS } = await import(pathToFileURL(join(root, "dist", "svg.js")).href);
writeFileSync(join(root, "dist", "faces.css"), FACE_CSS);
console.log("built dist/");
