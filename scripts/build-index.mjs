#!/usr/bin/env node
// Rebuilds the README repository index from the GitHub API.
// Usage: node scripts/build-index.mjs [--check] [--owner <name>] [--file README.md]
// Exit codes: 0 written or up to date, 1 README is stale (--check), 2 API or network error.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const START = "<!-- index:start -->";
export const END = "<!-- index:end -->";
const API = "https://api.github.com";
const SEMVER = /^v?(\d+)\.(\d+)\.(\d+)$/;

// Keeps public source repositories: no forks, no archived repos, no profile repo.
export function selectRepos(repos, owner) {
  return repos
    .filter((r) => !r.fork && !r.archived && !r.private)
    .filter((r) => r.name !== ".github" && r.name.toLowerCase() !== owner.toLowerCase())
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Picks the highest semantic version tag, else the first tag, else "none".
export function latestTag(tags) {
  if (!tags || !tags.length) return "none";
  const versions = tags
    .map((t) => ({ name: t.name, m: t.name.match(SEMVER) }))
    .filter((t) => t.m)
    .sort((a, b) => {
      for (let i = 1; i <= 3; i++) {
        const d = Number(b.m[i]) - Number(a.m[i]);
        if (d) return d;
      }
      return 0;
    });
  return versions.length ? versions[0].name : tags[0].name;
}

const cell = (text) => (text || "").replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();

// rows: [{ name, url, description, tag }]
export function renderTable(rows) {
  const lines = ["| Repository | Description | Latest tag |", "|---|---|---|"];
  for (const r of rows) {
    const tag = r.tag === "none" ? "none" : `\`${r.tag}\``;
    lines.push(`| [${r.name}](${r.url}) | ${cell(r.description) || "No description"} | ${tag} |`);
  }
  return lines.join("\n");
}

export function replaceIndex(markdown, table) {
  const start = markdown.indexOf(START);
  const end = markdown.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`missing "${START}" / "${END}" markers`);
  }
  return `${markdown.slice(0, start + START.length)}\n${table}\n${markdown.slice(end)}`;
}

export async function getJson(path, { token, fetchImpl = fetch } = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "bespoke-org-github",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetchImpl(`${API}${path}`, { headers });
  if (!res.ok) throw new Error(`GET ${path}: HTTP ${res.status}`);
  return res.json();
}

// Lists the public source repositories of an owner, filtered by selectRepos.
export async function fetchRepos(owner, { token, fetchImpl = fetch } = {}) {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await getJson(
      `/users/${owner}/repos?type=public&per_page=100&page=${page}`,
      { token, fetchImpl },
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return selectRepos(repos, owner);
}

export async function fetchRows(owner, { token, fetchImpl = fetch } = {}) {
  const rows = [];
  for (const r of await fetchRepos(owner, { token, fetchImpl })) {
    const tags = await getJson(`/repos/${owner}/${r.name}/tags?per_page=100`, { token, fetchImpl });
    rows.push({ name: r.name, url: r.html_url, description: r.description, tag: latestTag(tags) });
  }
  return rows;
}

function parseArgs(argv) {
  const opts = { check: false, owner: "techatbespokesoft", file: "README.md" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--check") opts.check = true;
    else if (argv[i] === "--owner") opts.owner = argv[++i];
    else if (argv[i] === "--file") opts.file = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  return opts;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opts = parseArgs(process.argv.slice(2));
  const file = resolve(opts.file);
  const current = readFileSync(file, "utf8");
  let rows;
  try {
    rows = await fetchRows(opts.owner, { token: process.env.GITHUB_TOKEN });
  } catch (err) {
    console.error(`could not read the GitHub API: ${err.message}`);
    process.exit(2);
  }
  const next = replaceIndex(current, renderTable(rows));
  if (opts.check) {
    if (next !== current) {
      console.error(`${opts.file} index is stale, run: npm run index`);
      process.exit(1);
    }
    console.log("index up to date");
  } else if (next === current) {
    console.log("index up to date");
  } else {
    writeFileSync(file, next);
    console.log(`index written: ${rows.length} repositories`);
  }
}
