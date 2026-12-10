#!/usr/bin/env node
// Fails when files under skills/lycana/ change without the skill's version
// rising. The version is `metadata.version` in skills/lycana/SKILL.md.
//
//   node scripts/check-version.mjs <base> [head]
//
// Compares <base>..<head> (head defaults to HEAD): the files changed between
// the two commits, and the version at each. CI passes the pull request's base,
// or the commit before a push to main.
import { execFileSync } from "node:child_process";

const SKILL_DIR = "skills/lycana/";
const SKILL_FILE = `${SKILL_DIR}SKILL.md`;
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const RULE =
  "Patch: wording fixes and corrections. Minor: something new the skill can do or a new reference. " +
  "Major: a change people must act on, such as a newer lycana command-line tool being required, or a removed or renamed workflow.";

const [base, head = "HEAD"] = process.argv.slice(2);
if (!base) {
  console.error("Usage: node scripts/check-version.mjs <base> [head]");
  process.exit(2);
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

// Reads `metadata:` then an indented `version:` from the frontmatter.
export function skillVersion(text) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/)?.[1];
  const metadata = frontmatter?.match(/^metadata:[ \t]*\r?\n((?:[ \t]+.*(?:\r?\n|$))*)/m)?.[1];
  const value = metadata?.match(/^[ \t]+version:[ \t]*["']?([^"'\s]+)["']?[ \t]*$/m)?.[1];
  return value ?? undefined;
}

function versionAt(rev) {
  try {
    return skillVersion(git("show", `${rev}:${SKILL_FILE}`));
  } catch {
    return undefined;
  }
}

function compare(a, b) {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  return 0;
}

function fail(message) {
  console.error(process.env.GITHUB_ACTIONS ? `::error title=Skill version::${message}` : message);
  process.exit(1);
}

const changed = git("diff", "--name-only", base, head, "--", `:(top)${SKILL_DIR}`)
  .split("\n")
  .filter(Boolean);
if (changed.length === 0) {
  console.log("The lycana skill did not change.");
  process.exit(0);
}
console.log(`The lycana skill changed:\n${changed.join("\n")}`);

const now = versionAt(head);
if (!now || !SEMVER.test(now))
  fail(`${SKILL_FILE} needs metadata.version set to a version like 1.2.3 (found ${now}).`);

const was = versionAt(base);
if (!was || !SEMVER.test(was)) {
  console.log(`The base has no skill version to compare with; ${now} passes.`);
  process.exit(0);
}

if (compare(now, was) !== 1)
  fail(`The skill changed, so raise metadata.version in ${SKILL_FILE} (now ${now}, base ${was}). ${RULE}`);

console.log(`The skill version went up from ${was} to ${now}.`);
