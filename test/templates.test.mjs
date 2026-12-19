import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const dir = new URL("../.github/ISSUE_TEMPLATE/", import.meta.url);
const load = (name) => parse(readFileSync(new URL(name, dir), "utf8"));

const LABELLED = new Set(["input", "textarea", "dropdown", "checkboxes"]);
const TYPES = new Set(["markdown", ...LABELLED]);

function checkForm(form) {
  assert.equal(typeof form.name, "string", "name");
  assert.equal(typeof form.description, "string", "description");
  assert.ok(Array.isArray(form.body) && form.body.length > 0, "body");
  const ids = new Set();
  for (const item of form.body) {
    assert.ok(TYPES.has(item.type), `type ${item.type}`);
    assert.equal(typeof item.attributes, "object", "attributes");
    if (item.type === "markdown") {
      assert.equal(typeof item.attributes.value, "string", "markdown value");
      continue;
    }
    assert.equal(typeof item.attributes.label, "string", "label");
    if (item.id) {
      assert.match(item.id, /^[A-Za-z0-9_-]+$/, "id format");
      assert.ok(!ids.has(item.id), `duplicate id ${item.id}`);
      ids.add(item.id);
    }
    if (item.type === "checkboxes" || item.type === "dropdown") {
      assert.ok(Array.isArray(item.attributes.options), "options");
    }
  }
  assert.ok(form.body.some((i) => i.type !== "markdown"), "at least one input");
}

for (const name of ["bug.yml", "feature.yml"]) {
  test(`${name} is a valid issue form`, () => checkForm(load(name)));
}

test("config.yml points security reports to SECURITY.md", () => {
  const config = load("config.yml");
  assert.equal(typeof config.blank_issues_enabled, "boolean");
  assert.ok(Array.isArray(config.contact_links));
  for (const link of config.contact_links) {
    for (const key of ["name", "url", "about"]) assert.equal(typeof link[key], "string", key);
  }
  assert.ok(config.contact_links.some((l) => l.url.endsWith("/SECURITY.md")));
});
