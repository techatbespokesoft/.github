# Changelog

All notable changes to this repository are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow semantic versioning.

## Unreleased

## [1.4.0] - 2026-12-19

### Added

- `scripts/build-index.mjs` and `npm run index`: rebuilds the README repository index from the
  GitHub API (name, description, latest tag), skipping forks, archived repositories and the profile
  repository. `--check` exits 1 when the README is stale. Tests use fixture JSON, no network.
- `index` job in the weekly workflow: runs the check with the workflow token and only warns when the
  API cannot be reached.
- Code owners convention per repository category in `docs/naming.md`, example file
  `docs/examples/CODEOWNERS` with placeholder teams, and a test that parses it.

### Changed

- README index table sits between `index:start` and `index:end` markers and shows the description
  and latest tag instead of category and status. `scripts/list-repos.mjs` test covers the markers.
- README documents the index script and the code owners convention; roadmap updated.

## [1.3.0] - 2026-12-19

### Added

- Shared issue forms (bug report, feature request), pull request template and an issue chooser
  that sends security reports to `SECURITY.md`.
- Weekly docs check workflow: runs `scripts/check-docs.mjs` on every repository in the index.
- `scripts/list-repos.mjs`: prints the repository names from the README index, with tests.
- Test that parses the issue forms and checks the required keys.

### Changed

- `yaml` added as a development dependency for the template test.
- README documents the templates and the weekly check; roadmap updated.

## [0.1.0] - 2026-12-18

### Added

- Organization profile and public repository index.
- Contributing guide, security policy, naming conventions and glossary.
- `scripts/check-docs.mjs`: relative link and style checker for Markdown, with tests.

### Changed

- Repository index and naming rules use the final repository names.
