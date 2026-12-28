# Releasing

How to cut a release of a public repository. Tags and versions follow
[naming.md](naming.md#tags-and-releases).

## 1. Pick the version

Read the `Unreleased` section of `CHANGELOG.md` and pick the next version with semantic versioning:

- Patch (`1.4.1`): bug fixes and doc fixes only. No new behaviour.
- Minor (`1.5.0`): new features, new files or options. Existing use keeps working.
- Major (`2.0.0`): anything that breaks existing use, such as a removed option, a renamed file or
  a changed output format. Issues and pull requests that need it carry the `breaking` label.
- Before `1.0.0`, a minor bump may break the API. Say so in the changelog.

## 2. Bump the version

```bash
npm version 1.5.0 --no-git-tag-version
```

This updates `package.json` and `package-lock.json` without creating a tag. Then search the
repository for the old version and update every other place that names it: version constants in
code, install snippets in the README such as `@v1.4.0` or `#v1.4.0`, and example configs.

```bash
git grep -n "1\.4\.0"
```

## 3. Write the changelog entry

Rename `## Unreleased` to `## [1.5.0] - YYYY-MM-DD` with today's date, then add a new empty
`## Unreleased` section above it. Group the entries under `Added`, `Changed`, `Fixed` and `Removed`.
Each entry says what changed for the user, not how.

## 4. Run the checks

```bash
npm ci
npm run lint
npm test
```

Then run the public safety gate on the release branch:

- Secret scan over the working tree and the full history, with zero findings.
- No personal data: no real names of customers, personal email addresses or phone numbers.
- No internal hosts: no internal hostnames, private URLs or IP addresses.
- No customer data outside the fake data generators.

## 5. Merge to main

Open a pull request with the version bump and the changelog entry, titled `Release 1.5.0`. Merge it
once CI passes. `main` must stay releasable, so do not merge anything else in between.

## 6. Create the release on GitHub

On GitHub, open Releases, choose Draft a new release and:

- Create the tag `v1.5.0` on `main`.
- Title the release `v1.5.0`.
- Paste the `## [1.5.0]` section of `CHANGELOG.md` as the notes.

Reusable actions also move their major tag (`v1`) to the new release.

## 7. Refresh the index

In this repository, rebuild the public repository index so it shows the new tag, then commit the
result:

```bash
npm run index
```
