---
name: changesets-claude
description: "Use when a change affects a versioned Veyra app or package, or when asked to add a changeset, check release status, bump versions, generate changelogs, enter prereleases, create snapshots, or tag a release."
---

# Changesets in Veyra

Invoke directly with `/changesets-claude`; Claude Code also loads this skill
automatically when the description matches.

## When to use

Use this skill for any change to `apps/server`, `apps/discordBot`, `apps/site`,
`packages/shared`, `packages/database`, the root package, or when the user asks
about versions, changelogs, releases or tags. Docs-only and test-only changes
need no release.

## Repository rules

- Package manager: pnpm 12.23.0. Use `pnpm`, never npm or yarn.
- Versions are independent. Unit names are exactly `veyra` (root), `api`,
  `discord-bot`, `site`, `shared`, `database`.
- The root is a real Changesets package: `.` is listed in
  `pnpm-workspace.yaml`, so it can take its own changeset. Root rule: use the
  highest bump among the packages in the release (major if any package is
  major, else minor if any is minor, else patch); for root-only changes use the
  bump implied by the change itself.
- `api` and the root are private but `privatePackages.version` and
  `privatePackages.tag` are `true`, so they still get versions, changelogs and
  tags. `ignore` is empty: no package is skipped.
- The baseline changesets covering work through 2026-11-28 were consumed. Do
  not recreate them; every package and the root already has a `CHANGELOG.md`.

## Add a changeset

Run `pnpm changeset` (or `pnpm exec changeset add`), or write
`.changeset/<short-name>.md` manually:

```md
---
"api": minor
"veyra": minor
---

Add a health-check route to the API.
```

Bump guidance: **patch** for fixes, internal refactors and config tweaks with
no behavior change; **minor** for new backwards-compatible features, routes,
exports or additive Prisma changes; **major** for breaking changes, removed or
renamed exports, required env changes and destructive Prisma changes. For a
release check that demands a changeset but no release is needed, use
`pnpm exec changeset add --empty`.

Write one or two sentences saying what changed and why, in English, with real
file/route names. Avoid "update", "misc" and generated noise.

## Status, version, release

- `pnpm exec changeset status` (script: `pnpm run changeset:status`) shows
  pending bumps and exits 1 when changed packages have no changeset.
- `pnpm run version` runs `changeset version` and then refreshes the lockfile
  with `pnpm install --lockfile-only --ignore-scripts`. Review every changed
  `package.json`, `CHANGELOG.md` and `pnpm-lock.yaml` before committing.
- `pnpm run release` runs `changeset git-tag`: it neither builds nor publishes
  to npm; it only creates local tags `name@version` for all packages, including
  private ones. Pushing tags requires explicit user approval.
- `pnpm run release:publish` runs `pnpm -r build && changeset publish`. This
  publishes to npm and is not used for normal Veyra releases; run it only with
  explicit user approval and configured npm credentials.
- Prereleases: `pnpm exec changeset pre enter <tag>` followed by the normal
  version flow, then `pnpm exec changeset pre exit` for the stable release.
- Snapshots: `pnpm exec changeset version --snapshot <name>` (optionally
  `--snapshot-prerelease-template <template>`) for test builds only; never
  publish a snapshot without approval.

## Safety

Never publish, push or tag without explicit user approval. Never edit a
generated `CHANGELOG.md` by hand except for a documented correction. Never put
tokens, credentials or `.env` values in changesets, docs or commits. The
GitHub token used by CI is provided by GitHub Actions; it is not stored here.

## Finish checklist

1. Diff reviewed and affected units identified.
2. Changeset added with exact package names, correct bump and a real summary
   (or `--empty` when no release is needed).
3. `pnpm exec changeset status` checked.
4. No hand-edited generated changelog, no secrets added.
5. No publish, push or tag performed without approval.

See `docs/versioning-and-releases.md` for the full guide.
