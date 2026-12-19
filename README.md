# .github

Organization-wide defaults for Bespoke public repositories: the org profile, contribution and
security policies, naming conventions and a glossary.

## Contents

| Path | Purpose |
|---|---|
| [profile/README.md](profile/README.md) | Organization profile shown on the GitHub org page |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to propose changes to any public repository |
| [SECURITY.md](SECURITY.md) | How to report a vulnerability |
| [docs/naming.md](docs/naming.md) | Repository, branch, tag and package naming |
| [docs/glossary.md](docs/glossary.md) | Terms used across our repositories |
| [.github/ISSUE_TEMPLATE/](.github/ISSUE_TEMPLATE/) | Default bug report and feature request forms |
| [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) | Default pull request description |
| [scripts/check-docs.mjs](scripts/check-docs.mjs) | Checks that Markdown links resolve and style rules hold |

GitHub applies `CONTRIBUTING.md`, `SECURITY.md` and the issue and pull request templates from this
repository to every public repository in the organization that does not have its own. The issue
chooser links security reports to the security policy instead of a public issue.

## Public repository index

| Repository | Category | Status |
|---|---|---|
| [bespoke-ui](https://github.com/techatbespokesoft/bespoke-ui) | Design system | v0.1 |
| [admin-dashboard-starter](https://github.com/techatbespokesoft/admin-dashboard-starter) | Template | v0.1 |
| [besonic-mcp](https://github.com/techatbespokesoft/besonic-mcp) | Distribution client | v0.1, waiting for the hosted endpoint |
| [bespoke-skills](https://github.com/techatbespokesoft/bespoke-skills) | Workflow skills | v0.1 |
| [bespoke-actions](https://github.com/techatbespokesoft/bespoke-actions) | Engineering tooling | v0.1 |

## Install

```bash
npm ci
npm run lint
npm test
```

`npm test` runs the unit tests and then checks every Markdown file in this repository.

## Example

```bash
node scripts/check-docs.mjs path/to/other/repo
```

It prints one line per problem (broken relative link, em dash, emoji) and exits non-zero if any exist.

## Roadmap

- Issue and pull request templates shared by all repositories.
- Run the docs checker on every public repository from a scheduled workflow.
- A `CODEOWNERS` convention per repository category.
