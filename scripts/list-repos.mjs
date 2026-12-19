#!/usr/bin/env node
// Prints the repository names listed in the README index table, one per line.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HEADING = "## Public repository index";
const REPO = /\]\(https:\/\/github\.com\/techatbespokesoft\/([A-Za-z0-9._-]+)\/?\)/;

export function listRepos(markdown) {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => l.trim() === HEADING);
  if (start === -1) throw new Error(`missing "${HEADING}" section`);
  const names = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("## ")) break;
    if (!line.trimStart().startsWith("|")) continue;
    const m = line.match(REPO);
    if (m && !names.includes(m[1])) names.push(m[1]);
  }
  return names;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = resolve(process.argv[2] || "README.md");
  const names = listRepos(readFileSync(file, "utf8"));
  if (!names.length) {
    console.error(`no repositories found in ${file}`);
    process.exit(1);
  }
  console.log(names.join("\n"));
}
