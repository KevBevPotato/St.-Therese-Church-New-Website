import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const outputDirectory = path.join(projectRoot, ".api-build");
const result = spawnSync(
  "pnpm",
  [
    "exec",
    "tsc",
    "server/submit.ts",
    "--target",
    "ES2022",
    "--module",
    "commonjs",
    "--esModuleInterop",
    "--skipLibCheck",
    "--outDir",
    outputDirectory,
    "--moduleResolution",
    "node",
    "--types",
    "node",
    "--noEmit",
    "false",
  ],
  { cwd: projectRoot, stdio: "inherit" }
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

mkdirSync(path.join(projectRoot, "api"), { recursive: true });
copyFileSync(
  path.join(outputDirectory, "server", "submit.js"),
  path.join(projectRoot, "api", "submit.js")
);
rmSync(outputDirectory, { recursive: true, force: true });
