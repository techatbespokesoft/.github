# Naming conventions

## Repositories

- Lowercase, words separated by hyphens.
- Flagship projects use a tailoring codename: `tailor` (design system), `atelier` (admin console
  starter). Titles capitalise the codename: Tailor, Atelier.
- Utilities use the `bespoke-` prefix: `bespoke-actions`, `bespoke-agent-skills`.
- Product integrations use the product name: `<product>-mcp`, `<product>-sdk`.

## Branches

- `main` is always releasable.
- Work branches: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.

## Tags and releases

- Semantic versioning, tags prefixed with `v`: `v0.1.0`.
- Before `v1.0.0`, a minor bump may break the API. The changelog says so.
- Reusable actions also move a major tag (`v1`) to the latest compatible release.

## Packages

- npm scope `@bespoke` when published. Package name matches the repository name.

## Commits

- Imperative mood, under 72 characters for the subject: `Add pacing skill`.
- Optional prefix: `feat:`, `fix:`, `docs:`, `ci:`, `chore:`.
