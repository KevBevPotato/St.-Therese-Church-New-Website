import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const result = spawnSync(
  "pnpm",
  [
    "exec",
    "esbuild",
    "server/submit.ts",
    "--bundle",
    "--platform=node",
    "--format=cjs",
    "--target=node20",
    "--outfile=api/submit.js",
  ],
  { cwd: projectRoot, stdio: "inherit" }
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
