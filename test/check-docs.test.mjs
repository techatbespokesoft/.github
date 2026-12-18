import { test } from "node:test";
import assert from "node:assert/strict";
import { checkText } from "../scripts/check-docs.mjs";

const none = () => false;
const all = () => true;

test("flags a broken relative link", () => {
  const p = checkText("see [x](missing.md)", "/r/README.md", none);
  assert.equal(p.length, 1);
  assert.equal(p[0].rule, "broken-link");
});

test("accepts resolvable and external links", () => {
  const p = checkText("[a](docs/a.md) [b](https://example.com) [c](#top)", "/r/README.md", all);
  assert.deepEqual(p, []);
});

test("flags em dash and emoji outside code fences", () => {
  const p = checkText("one \u2014 two\n\u{1F680} launch", "/r/x.md", all);
  assert.deepEqual(p.map((x) => x.rule), ["em-dash", "emoji"]);
});

test("ignores content inside code fences", () => {
  const p = checkText("```\n[x](nope.md) \u2014\n```", "/r/x.md", none);
  assert.deepEqual(p, []);
});
