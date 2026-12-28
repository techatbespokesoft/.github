#!/usr/bin/env node
// Compares the labels of each public repository with labels.yml. Read only: never writes labels.
// Usage: node scripts/check-labels.mjs [--json] [--owner <name>] [--file labels.yml]
// Exit codes: 0 all repositories match, 1 a label is missing or different, 2 API or network error.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { fetchRepos, getJson } from "./build-index.mjs";

const COLOR = /^[0-9a-fA-F]{6}$/;
export const MAX_DESCRIPTION = 100;

const key = (name) => name.toLowerCase();
const norm = (label) => ({
  name: label.name,
  color: String(label.color || "").toLowerCase(),
  description: label.description || "",
});

// Returns one message per problem in a parsed labels.yml.
export function validateLabels(labels) {
  if (!Array.isArray(labels) || !labels.length) return ["labels.yml must be a non-empty list"];
  const problems = [];
  const seen = new Set();
  labels.forEach((l, i) => {
    const at = `label ${i + 1}`;
    if (!l || typeof l.name !== "string" || !l.name.trim()) {
      problems.push(`${at}: name is required`);
      return;
    }
    if (seen.has(key(l.name))) problems.push(`${at}: duplicate name "${l.name}"`);
    seen.add(key(l.name));
    if (typeof l.color !== "string" || !COLOR.test(l.color)) {
      problems.push(`${at}: color must be six hex digits without "#"`);
    }
    if (typeof l.description !== "string" || !l.description.trim()) {
      problems.push(`${at}: description is required`);
    } else if (l.description.length > MAX_DESCRIPTION) {
      problems.push(`${at}: description is longer than ${MAX_DESCRIPTION} characters`);
    } else if (l.description.includes("\n")) {
      problems.push(`${at}: description must be one line`);
    }
  });
  return problems;
}

export function loadLabels(text) {
  const labels = parse(text);
  const problems = validateLabels(labels);
  if (problems.length) throw new Error(problems.join("\n"));
  return labels.map(norm);
}

// expected: labels from labels.yml; actual: labels from the API. Names match case-insensitively.
export function diffLabels(expected, actual) {
  const have = new Map(actual.map((l) => [key(l.name), norm(l)]));
  const want = new Set(expected.map((l) => key(l.name)));
  const missing = [];
  const different = [];
  for (const e of expected.map(norm)) {
    const a = have.get(key(e.name));
    if (!a) {
      missing.push(e.name);
      continue;
    }
    const changes = {};
    if (a.color !== e.color) changes.color = { expected: e.color, actual: a.color };
    if (a.description !== e.description) {
      changes.description = { expected: e.description, actual: a.description };
    }
    if (Object.keys(changes).length) different.push({ name: e.name, ...changes });
  }
  const extra = actual.filter((l) => !want.has(key(l.name))).map((l) => l.name).sort();
  return { missing, different, extra };
}

export const isClean = (diff) => !diff.missing.length && !diff.different.length;

export function exitCode(results) {
  return results.every(isClean) ? 0 : 1;
}

// results: [{ repo, missing, different, extra }]
export function renderText(results) {
  const lines = [];
  for (const r of results) {
    lines.push(`${r.repo}: ${isClean(r) ? "ok" : "differs"}`);
    for (const name of r.missing) lines.push(`  missing: ${name}`);
    for (const d of r.different) {
      const parts = [];
      if (d.color) parts.push(`color ${d.color.actual} (want ${d.color.expected})`);
      if (d.description) parts.push(`description "${d.description.actual}" (want "${d.description.expected}")`);
      lines.push(`  different: ${d.name}: ${parts.join(", ")}`);
    }
    if (r.extra.length) lines.push(`  extra (info): ${r.extra.join(", ")}`);
  }
  const bad = results.filter((r) => !isClean(r)).length;
  lines.push(bad ? `${bad} of ${results.length} repositories differ` : "labels ok");
  return lines.join("\n");
}

export async function fetchLabels(owner, repo, { token, fetchImpl = fetch } = {}) {
  const labels = [];
  for (let page = 1; ; page++) {
    const batch = await getJson(`/repos/${owner}/${repo}/labels?per_page=100&page=${page}`, {
      token,
      fetchImpl,
    });
    labels.push(...batch);
    if (batch.length < 100) break;
  }
  return labels;
}

export async function checkOwner(owner, expected, { token, fetchImpl = fetch } = {}) {
  const results = [];
  for (const r of await fetchRepos(owner, { token, fetchImpl })) {
    const actual = await fetchLabels(owner, r.name, { token, fetchImpl });
    results.push({ repo: r.name, ...diffLabels(expected, actual) });
  }
  return results;
}

function parseArgs(argv) {
  const opts = { json: false, owner: "techatbespokesoft", file: "labels.yml" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--json") opts.json = true;
    else if (argv[i] === "--owner") opts.owner = argv[++i];
    else if (argv[i] === "--file") opts.file = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  return opts;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opts = parseArgs(process.argv.slice(2));
  const expected = loadLabels(readFileSync(resolve(opts.file), "utf8"));
  let results;
  try {
    results = await checkOwner(opts.owner, expected, { token: process.env.GITHUB_TOKEN });
  } catch (err) {
    console.error(`could not read the GitHub API: ${err.message}`);
    process.exit(2);
  }
  const code = exitCode(results);
  if (opts.json) console.log(JSON.stringify({ owner: opts.owner, ok: code === 0, repos: results }, null, 2));
  else console.log(renderText(results));
  process.exit(code);
}
