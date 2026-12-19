import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  START,
  END,
  selectRepos,
  latestTag,
  renderTable,
  replaceIndex,
  fetchRows,
} from "../scripts/build-index.mjs";
import { listRepos } from "../scripts/list-repos.mjs";

const fixture = (name) => JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8"));
const repos = fixture("repos.json");
const tags = fixture("tags.json");

function fakeFetch(url) {
  const path = new URL(url).pathname;
  let body;
  if (path === "/users/acme/repos") body = repos;
  else {
    const m = path.match(/^\/repos\/acme\/([^/]+)\/tags$/);
    if (!m) return Promise.resolve({ ok: false, status: 404 });
    body = tags[m[1]];
  }
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
}

test("skips forks, archived repos and profile repos, sorted by name", () => {
  assert.deepEqual(
    selectRepos(repos, "acme").map((r) => r.name),
    ["alpha-ui", "beta-starter", "zeta-tool"],
  );
});

test("picks the highest semantic version tag", () => {
  assert.equal(latestTag(tags["alpha-ui"]), "v0.10.0");
  assert.equal(latestTag(tags["zeta-tool"]), "nightly");
  assert.equal(latestTag([]), "none");
  assert.equal(latestTag(undefined), "none");
});

test("renders one escaped row per repository", async () => {
  const rows = await fetchRows("acme", { fetchImpl: fakeFetch });
  assert.equal(
    renderTable(rows),
    [
      "| Repository | Description | Latest tag |",
      "|---|---|---|",
      "| [alpha-ui](https://github.com/acme/alpha-ui) | Alpha design system | `v0.10.0` |",
      "| [beta-starter](https://github.com/acme/beta-starter) | No description | none |",
      "| [zeta-tool](https://github.com/acme/zeta-tool) | Zeta \\| command line tool | `nightly` |",
    ].join("\n"),
  );
});

test("fetchRows reports HTTP errors", async () => {
  await assert.rejects(fetchRows("nobody", { fetchImpl: fakeFetch }), /HTTP 404/);
});

test("replaces only the text between the markers", () => {
  const md = `# x\n\n${START}\nold\n${END}\n\nafter\n`;
  assert.equal(replaceIndex(md, "new"), `# x\n\n${START}\nnew\n${END}\n\nafter\n`);
  const twice = replaceIndex(replaceIndex(md, "new"), "new");
  assert.equal(twice, replaceIndex(md, "new"));
});

test("throws when the markers are missing", () => {
  assert.throws(() => replaceIndex("# no markers", "t"), /markers/);
});

test("this README has the markers and a table list-repos can read", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes(START) && readme.includes(END));
  const section = readme.slice(readme.indexOf(START) + START.length, readme.indexOf(END));
  assert.match(section.trim(), /^\| Repository \| Description \| Latest tag \|/);
  assert.ok(listRepos(readme).length >= 1);
});
