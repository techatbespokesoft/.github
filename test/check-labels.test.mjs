import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import {
  MAX_DESCRIPTION,
  validateLabels,
  loadLabels,
  diffLabels,
  exitCode,
  renderText,
  checkOwner,
} from "../scripts/check-labels.mjs";

const fixture = (name) => JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8"));
const repos = fixture("repos.json");
const labels = fixture("labels.json");
const source = readFileSync(new URL("../labels.yml", import.meta.url), "utf8");

const expected = [
  { name: "bug", color: "d73a4a", description: "Something is not working" },
  { name: "enhancement", color: "a2eeef", description: "New feature or request" },
];

function fakeFetch(url, options) {
  assert.equal(options.method, undefined, "only GET requests");
  const path = new URL(url).pathname;
  let body;
  if (path === "/users/acme/repos") body = repos;
  else {
    const m = path.match(/^\/repos\/acme\/([^/]+)\/labels$/);
    if (!m || !labels[m[1]]) return Promise.resolve({ ok: false, status: 404 });
    body = labels[m[1]];
  }
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
}

test("labels.yml is valid: unique names, hex colors, short one-line descriptions", () => {
  const list = parse(source);
  assert.deepEqual(validateLabels(list), []);
  const names = list.map((l) => l.name.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  for (const l of list) {
    assert.match(l.color, /^[0-9a-f]{6}$/, l.name);
    assert.ok(l.description.length <= MAX_DESCRIPTION, l.name);
  }
  for (const name of ["bug", "enhancement", "documentation", "security", "breaking"]) {
    assert.ok(names.includes(name), name);
  }
});

test("labels.yml covers the labels the issue forms apply", () => {
  const names = parse(source).map((l) => l.name);
  for (const form of ["bug.yml", "feature.yml"]) {
    const text = readFileSync(new URL(`../.github/ISSUE_TEMPLATE/${form}`, import.meta.url), "utf8");
    for (const label of parse(text).labels || []) assert.ok(names.includes(label), `${form}: ${label}`);
  }
});

test("validateLabels reports duplicates, bad colors and long descriptions", () => {
  const problems = validateLabels([
    { name: "bug", color: "d73a4a", description: "ok" },
    { name: "Bug", color: "#d73a4a", description: "x".repeat(MAX_DESCRIPTION + 1) },
    { name: "", color: "fff", description: "" },
  ]);
  assert.equal(problems.length, 4);
  assert.match(problems[0], /duplicate/);
  assert.match(problems[1], /color/);
  assert.match(problems[2], /longer/);
  assert.match(problems[3], /name/);
  assert.deepEqual(validateLabels([]), ["labels.yml must be a non-empty list"]);
});

test("loadLabels throws on an invalid file", () => {
  assert.throws(() => loadLabels("- name: bug\n  color: red\n  description: x\n"), /color/);
});

test("diff matches names case-insensitively and reports extras", () => {
  assert.deepEqual(diffLabels(expected, labels["alpha-ui"]), {
    missing: [],
    different: [],
    extra: ["question"],
  });
});

test("diff reports color and description differences", () => {
  assert.deepEqual(diffLabels(expected, labels["beta-starter"]), {
    missing: [],
    different: [
      { name: "bug", color: { expected: "d73a4a", actual: "ee0701" } },
      {
        name: "enhancement",
        description: { expected: "New feature or request", actual: "" },
      },
    ],
    extra: [],
  });
});

test("diff reports missing labels", () => {
  assert.deepEqual(diffLabels(expected, []).missing, ["bug", "enhancement"]);
});

test("checkOwner reads every public repository with GET only", async () => {
  const results = await checkOwner("acme", expected, { fetchImpl: fakeFetch });
  assert.deepEqual(
    results.map((r) => r.repo),
    ["alpha-ui", "beta-starter", "zeta-tool"],
  );
  assert.equal(exitCode(results), 1);
  assert.equal(exitCode(results.slice(0, 1)), 0, "extras alone do not fail");
  const text = renderText(results);
  assert.match(text, /^alpha-ui: ok$/m);
  assert.match(text, /extra \(info\): question/);
  assert.match(text, /different: bug: color ee0701 \(want d73a4a\)/);
  assert.match(text, /missing: enhancement/);
  assert.match(text, /2 of 3 repositories differ$/);
});

test("checkOwner reports HTTP errors", async () => {
  await assert.rejects(checkOwner("nobody", expected, { fetchImpl: fakeFetch }), /HTTP 404/);
});
