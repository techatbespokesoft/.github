# Contributing

Thanks for taking the time to improve a Bespoke repository.

## Before you start

- Search open issues first. If none fits, open one describing the problem or the change.
- Small fixes (typos, broken links, a failing test) can go straight to a pull request.

## Pull requests

1. Fork the repository and branch from `main`. Name the branch `fix/<topic>` or `feat/<topic>`.
2. Keep the change focused. One pull request, one purpose.
3. Run `npm run lint` and `npm test` locally. CI runs the same commands.
4. Update `CHANGELOG.md` under `Unreleased`.
5. Describe what changed and why. Link the issue.

Maintainers cut releases with the checklist in [docs/releasing.md](docs/releasing.md).

## Style

- English for code, comments and documentation.
- Plain, short sentences. No emoji in code or docs.
- Do not commit secrets, real customer data, hostnames or IP addresses. Use the fake data
  generators each repository provides.

## Licence

By contributing you agree that your contribution is licensed under the repository's MIT licence.
