import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const OWNER = /^@[A-Za-z0-9-]+\/[A-Za-z0-9_-]+$/;

function parseCodeowners(text) {
  const rules = [];
  text.split("\n").forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith("#")) return;
    const [pattern, ...owners] = line.split(/\s+/);
    rules.push({ line: i + 1, pattern, owners });
  });
  return rules;
}

const example = readFileSync(new URL("../docs/examples/CODEOWNERS", import.meta.url), "utf8");

test("every rule is a path pattern followed by at least one team", () => {
  const rules = parseCodeowners(example);
  assert.ok(rules.length > 0, "no rules");
  for (const r of rules) {
    assert.ok(!r.pattern.startsWith("@"), `line ${r.line}: missing path pattern`);
    assert.ok(r.owners.length >= 1, `line ${r.line}: no owner`);
    for (const o of r.owners) assert.match(o, OWNER, `line ${r.line}: owner ${o}`);
  }
});

test("only placeholder teams are used", () => {
  for (const r of parseCodeowners(example)) {
    assert.ok(r.owners.every((o) => o.startsWith("@your-org/")), `line ${r.line}`);
  }
});

test("the catch-all rule comes first", () => {
  assert.equal(parseCodeowners(example)[0].pattern, "*");
});

test("parser rejects a line without owners", () => {
  const [rule] = parseCodeowners("/docs/\n");
  assert.equal(rule.owners.length, 0);
});
