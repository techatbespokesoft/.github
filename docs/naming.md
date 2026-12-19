# Naming conventions

## Repositories

- Lowercase, words separated by hyphens.
- Utilities and libraries use the `bespoke-` prefix: `bespoke-ui`, `bespoke-actions`,
  `bespoke-skills`.
- Templates end in `-starter`: `admin-dashboard-starter`.
- Product integrations use the product name: `<product>-mcp`, `<product>-sdk`.

## Branches

- `main` is always releasable.
- Work branches: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.

## Tags and releases

- Semantic versioning, tags prefixed with `v`: `v0.1.0`.
- Before `v1.0.0`, a minor bump may break the API. The changelog says so.
- Reusable actions also move a major tag (`v1`) to the latest compatible release.

## Code owners

Every public repository has a `.github/CODEOWNERS` file. Start from
[examples/CODEOWNERS](examples/CODEOWNERS) and keep the rules that match the repository category.
Owners are teams, never single people, so reviews do not stop when someone is away. The example uses
placeholder teams such as `@your-org/maintainers`; replace them with real teams when copying.

| Category | Pattern | Owners |
|---|---|---|
| Every repository | `*` | `@your-org/maintainers` |
| Every repository | `/.github/`, `/package.json`, `/package-lock.json` | `@your-org/maintainers`, `@your-org/platform` for `/.github/` |
| Every repository | `*.md`, `/docs/` | `@your-org/docs` |
| Libraries (`bespoke-*`) | `/src/`, `/test/` | `@your-org/library-owners` |
| Templates (`*-starter`) | `/app/`, `/server/` | `@your-org/template-owners` |
| Product integrations (`<product>-mcp`, `<product>-sdk`) | `/client/`, `/configs/` | `@your-org/product-owners` |

- Put the catch-all `*` rule first. GitHub uses the last matching rule, so narrower rules go below it.
- Each rule is one path pattern followed by one or more owners.
- Turn on "Require review from Code Owners" in the branch protection for `main`.

## Packages

- npm scope `@bespoke` when published. Package name matches the repository name.

## Commits

- Imperative mood, under 72 characters for the subject: `Add pacing skill`.
- Optional prefix: `feat:`, `fix:`, `docs:`, `ci:`, `chore:`.
