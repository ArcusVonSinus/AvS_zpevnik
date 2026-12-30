import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

// Include the actual build inputs, without requiring Git history or runtime data.
const inputs = [
  "README.md", "license.txt", "package.json", "package-lock.json", "tsconfig.json",
  "src", "public", "functions", "scripts", "tests",
  ...[".gitignore", ".containerignore", "Containerfile", "container"].filter(path => existsSync(path))
];
mkdirSync("build", { recursive: true });
execFileSync("tar", ["-czf", "build/source.tar.gz", ...inputs], { stdio: "inherit" });
copyFileSync("license.txt", "build/license.txt");
