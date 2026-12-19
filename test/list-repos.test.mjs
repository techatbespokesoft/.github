import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { listRepos } from "../scripts/list-repos.mjs";

const sample = `# x

## Contents

| [other](https://github.com/techatbespokesoft/not-indexed) | Elsewhere |

## Public repository index

<!-- index:start -->
| Repository | Description | Latest tag |
|---|---|---|
| [alpha](https://github.com/techatbespokesoft/alpha) | Tooling | \`v0.1.0\` |
| [beta-starter](https://github.com/techatbespokesoft/beta-starter/) | Template | none |
| [ext](https://github.com/someone-else/ext) | External | \`v1.0.0\` |
<!-- index:end -->

## Install
| [late](https://github.com/techatbespokesoft/late) | After | v0 |
`;

test("reads names from the index table between the markers only", () => {
  assert.deepEqual(listRepos(sample), ["alpha", "beta-starter"]);
});

test("throws when the index section is missing", () => {
  assert.throws(() => listRepos("# nothing here"), /missing/);
});

test("finds the repositories in this README", () => {
  const names = listRepos(readFileSync(new URL("../README.md", import.meta.url), "utf8"));
  assert.ok(names.length >= 1);
  assert.ok(names.every((n) => /^[a-z0-9-]+$/.test(n)));
});
