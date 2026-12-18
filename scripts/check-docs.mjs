#!/usr/bin/env node
// Checks Markdown files: relative links must resolve; no em dashes; no emoji.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SKIP = new Set(["node_modules", ".git", "coverage"]);
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const LINK = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

export function listMarkdown(root) {
  const out = [];
  for (const name of readdirSync(root)) {
    if (SKIP.has(name)) continue;
    const p = join(root, name);
    if (statSync(p).isDirectory()) out.push(...listMarkdown(p));
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

export function checkText(text, file, exists = existsSync) {
  const problems = [];
  let inFence = false;
  text.split("\n").forEach((line, i) => {
    const n = i + 1;
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    if (inFence) return;
    if (line.includes("\u2014")) problems.push({ file, line: n, rule: "em-dash" });
    if (EMOJI.test(line)) problems.push({ file, line: n, rule: "emoji" });
    for (const m of line.matchAll(LINK)) {
      const target = m[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const path = resolve(dirname(file), target.split("#")[0]);
      if (!exists(path)) problems.push({ file, line: n, rule: "broken-link", target });
    }
  });
  return problems;
}

export function checkRepo(root) {
  return listMarkdown(root).flatMap((f) => checkText(readFileSync(f, "utf8"), f));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] || ".");
  const problems = checkRepo(root);
  for (const p of problems) {
    console.log(`${relative(root, p.file)}:${p.line} ${p.rule}${p.target ? " " + p.target : ""}`);
  }
  console.log(problems.length ? `${problems.length} problem(s)` : "docs ok");
  process.exit(problems.length ? 1 : 0);
}
