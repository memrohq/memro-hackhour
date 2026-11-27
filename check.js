// npm run check <exercise>: runs that exercise's checks against src/.
// The checks live on the `checks` branch, not here, so an agent working in
// this repo can't read the rule it is supposed to learn from a teammate.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const n = process.argv[2];
if (!["1", "2", "3"].includes(n)) {
  console.error("Usage: npm run check <1|2|3>");
  process.exit(2);
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const UPSTREAM = "https://github.com/memrohq/memro-hackhour";
const has = (r) => { try { return git("rev-parse", "--verify", "-q", r); } catch { return false; } };
// A GitHub fork copies only main by default, so fetch the checks from upstream once.
if (!has("origin/checks") && !has("checks")) {
  try { git("fetch", "-q", UPSTREAM, "checks:checks"); } catch { /* offline: reported below */ }
}
const ref = ["origin/checks", "checks"].find(has);
if (!ref) {
  console.error(`No checks branch, and ${UPSTREAM} couldn't be reached. Run: git fetch ${UPSTREAM} checks:checks`);
  process.exit(2);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hackhour-"));
fs.cpSync("src", path.join(dir, "src"), { recursive: true });
fs.writeFileSync(path.join(dir, "package.json"), '{ "type": "module" }');
fs.mkdirSync(path.join(dir, n));
const files = git("ls-tree", "--name-only", `${ref}:${n}`).split("\n").map((f) => {
  fs.writeFileSync(path.join(dir, n, f), git("show", `${ref}:${n}/${f}`));
  return path.join(dir, n, f);
});
try {
  // Files, not the folder: Node 22+ no longer runs a folder passed to --test.
  execFileSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
  console.log(`\nExercise ${n}: passed.`);
} catch {
  console.log(`\nExercise ${n}: failed. The failing test above says what is missing or which rule was broken.`);
  process.exitCode = 1;
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
