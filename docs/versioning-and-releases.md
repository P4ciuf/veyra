# Versioning and releases

This repository uses [Changesets](https://changesets.dev/) with pnpm. Changesets
owns every `version` field, every `CHANGELOG.md` and the release tags; agents and
contributors add changesets instead of editing versions by hand.

## Versioning model

Versions are independent: each unit moves only when its own changeset requires
it. The root is a tracked unit as well, because `.` is listed in
`pnpm-workspace.yaml`.

| Unit | Path | Current version | Private | Changelog |
| --- | --- | --- | --- | --- |
| `veyra` | `package.json` (root) | 2.0.0 | Yes | [`CHANGELOG.md`](../CHANGELOG.md) |
| `server` | `apps/server/` | 1.0.0 | Yes | [`apps/server/CHANGELOG.md`](../apps/server/CHANGELOG.md) (still headed `# api`) |
| `discord-bot` | `apps/discordBot/` | 0.2.2 | No | [`apps/discordBot/CHANGELOG.md`](../apps/discordBot/CHANGELOG.md) |
| `site` | `apps/site/` | 1.1.0 | No | [`apps/site/CHANGELOG.md`](../apps/site/CHANGELOG.md) |
| `shared` | `packages/shared/` | 0.1.1 | No | [`packages/shared/CHANGELOG.md`](../packages/shared/CHANGELOG.md) |
| `database` | `packages/database/` | 1.0.1 | No | [`packages/database/CHANGELOG.md`](../packages/database/CHANGELOG.md) |

The baseline changesets applied on 2026-11-28 produced the `1.0.0` / `0.1.0` /
`0.2.1` / `1.0.0` / `0.1.1` / `1.0.0` versions; see
[Baseline changelog](#baseline-changelog). A second patch release on 2026-11-29
bumped `veyra`, `api`, `discord-bot` and `database` for the build-configuration
fixes. The `api` directory was renamed from `apps/api` to `apps/server` without
changing the package name or changelog identity. On 2026-12-01 the manifest was
renamed to `server`, so `server` is now the workspace unit while the historical
`api` tags and changelog heading remain. On 2026-12-02 the pending changesets were
applied manually: `server` 0.1.1 → 1.0.0 (breaking environment contract),
`site` 1.0.0 → 1.1.0 (two additive public-site changesets) and `veyra` 1.0.1 →
2.0.0 (root rule: highest bump in the release). `discord-bot`, `shared` and
`database` had comment-only diffs, so they keep their versions and their
changelogs already match their manifests.

**Root rule.** A changeset for the root uses the highest bump among the packages
in the same release: major if any package is major, otherwise minor if any is
minor, otherwise patch. For a root-only change (tooling, CI, workspace config),
choose the bump implied by the change itself. The root is private but is still
versioned and tagged because `privatePackages` enables both.

`privatePackages.version` and `privatePackages.tag` are both `true`, so `server` and
`veyra` also receive versions, changelogs and tags; they are never published to
npm. `ignore` is empty, so no workspace unit is skipped. `fixed` and `linked` are
empty: no package group shares or locks versions.

## Changesets setup

- Package manager: pnpm 12.23.0 (pinned in `devEngines` and CI). Use `pnpm`, not
  npm or yarn, for repository commands.
- Root dev dependencies: `@changesets/cli` 3.1.0 and
  `@changesets/changelog-github` 2.0.0. The GitHub generator is used because the
  verified remote is `https://github.com/P4ciuf/veyra.git`; its `repo` option is
  `P4ciuf/veyra`. A `GITHUB_TOKEN` with `read:user` and `repo:status` is optional
  locally: CI supplies its own token, and without one some generated link
  placeholders stay empty. No token is stored in this repository.
- `.changeset/config.json`: `baseBranch: "main"` (the real default branch),
  `access: "restricted"`, `commit: false`, `updateInternalDependencies: "patch"`,
  `privatePackages: { "version": true, "tag": true }`, empty `fixed`, `linked`
  and `ignore`. Internal `workspace:*` dependencies need no manual edit when a
  dependency is bumped.
- `.changeset/` also contains `README.md` (short pointer to this guide) and one
  Markdown file per pending change. Files are consumed by `changeset version`.

### Root scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `pnpm changeset` | `changeset` | Interactive prompt that writes a new changeset file |
| `pnpm run changeset:status` | `changeset status` | List pending bumps; exits 1 when a changed package has no changeset or a changeset names a package outside the workspace |
| `pnpm run version` | `changeset version && pnpm install --lockfile-only --ignore-scripts` | Apply changesets: bump versions, regenerate changelogs, refresh the lockfile |
| `pnpm run release` | `changeset git-tag` | Create local `name@version` tags for all units, including private ones; no npm publish and no push |
| `pnpm run release:publish` | `pnpm -r build && changeset publish` | Opt-in npm publish; requires explicit user approval and npm credentials |

Pre-release and snapshot flows use the CLI directly:
`pnpm exec changeset pre enter <tag>`, `pnpm exec changeset pre exit`, and
`pnpm exec changeset version --snapshot <name>` (optionally with
`--snapshot-prerelease-template <template>`).

## Day-to-day workflow

1. Inspect the diff and list the affected units.
2. Run `pnpm changeset` (or `pnpm exec changeset add`), or write
   `.changeset/<short-name>.md` by hand:

   ```md
   ---
   "server": minor
   "veyra": minor
   ---

   Add a health-check route to the API.
   ```

3. Choose the bump: **patch** for fixes, internal refactors and config changes
   with no behavior change; **minor** for backwards-compatible features, routes,
   exports or additive Prisma changes; **major** for breaking changes, removed or
   renamed exports, required env changes and destructive Prisma changes. Apply
   the root rule when `veyra` is included.
4. Write a short, concrete English summary: what changed, why, and the real
   file or route names. Avoid vague wording such as "update" or "misc".
5. Run `pnpm exec changeset status` and commit the changeset with the code.

Docs-only changes, test-only changes under `tests/` and formatting changes do
not need a changeset. If a CI check requires one anyway, use
`pnpm exec changeset add --empty`.

## Release workflow

`pnpm run version` consumes the changesets, updates the affected `package.json`
files and appends a section to each `CHANGELOG.md`. Review those diffs, then
commit them before releasing. See [Contributing](./contributing.md) for the
quality gates that precede a release.

Normal releases publish nothing to npm: `pnpm run release` only creates local
git tags such as `veyra@1.0.1`, `server@0.1.1` (future; the existing tag is the
historical `api@0.1.1`) and `site@1.0.0`. Verify them with
`git tag -l`: in this workspace Changesets 3.1.0 printed "Created git tags"
without writing the refs, so the six tags for the 2026-11-29 release were
created with `git tag -a <name> -m <name>`. Pushing those tags or creating remote
releases needs explicit user approval. `release:publish`
exists for a future decision to publish to npm; it is not part of the standard
flow and must never be run without approval and configured credentials.

For a beta line, enter prerelease mode with `pnpm exec changeset pre enter beta`,
run the usual version flow, then `pnpm exec changeset pre exit` before the stable
release. For disposable test builds use
`pnpm exec changeset version --snapshot pr123`; do not publish snapshots to npm.

### CI integration

`.github/workflows/release.yml` runs on pushes to `main`. It uses the official
`changesets/action@v1`: when changesets exist it opens or updates a version pull
request using `pnpm run version`; when none exist it does nothing. No `publish`
script is configured for the action, so CI never publishes to npm and never
creates or pushes tags. Tagging stays a manual, approval-gated step with
`pnpm run release`. The workflow uses the same Node.js 24 and pnpm 12.23.0 setup
as CI and `contents: write` plus `pull-requests: write` permissions. The action
receives the built-in `secrets.GITHUB_TOKEN`; no token value is stored in the
repository.

Before this workflow can open version pull requests, the repository setting
**Actions → General → Allow GitHub Actions to create and approve pull requests**
must be enabled by a maintainer. No `NPM_TOKEN` is configured because no package
is published to npm. The quality workflow remains `.github/workflows/ci.yml`.

## Baseline changelog

The repository uses global `vX.Y.Z` tags: `v0.1.0` (`28fce8f`), `v0.2.0`
(`439bb96`), `v0.3.0` (`cef5e94`), `v1.0.0` and `v1.0.1` (the latest). To avoid recording the later releases
twice, the baseline is the `v0.3.0` release commit `cef5e94`: every change after
that commit, including the uncommitted workspace restructure analyzed on
2026-11-28, was grouped by unit and written as six changesets (one per unit).
Running `pnpm run version` consumed them and produced the baseline versions
summarized in the [table above](#versioning-model). The 2026-11-29 patch release
added the current versions.

Each generated file starts with the baseline version section; older manual
Keep-a-Changelog entries are retained below the generated section in the root
file. The summaries are grounded in the diff against `cef5e94`: new API service,
workspace move to `apps/*` and `packages/*`, removal of the site's auth API,
destructive Prisma migration, bot loader/Dockerfile updates and typed database
repositories. The baseline changesets are consumed and must not be recreated.
`packages/database/CHANGELOG.md` records a follow-up from the baseline release:
the catalog-bot input types still referenced fields removed by the migration.
That drift was later corrected and its patch changeset was consumed by the
2026-11-29 release; the older generated entry is kept as-is because generated
changelogs are not hand-edited.

## Agent skills

Each tool has its own skill with the same rules and only format/location
differences. Keep the three bodies aligned when updating the policy.

| Tool | Location | Discovery / invocation |
| --- | --- | --- |
| OpenCode | `.opencode/skills/changesets-opencode/SKILL.md` | Auto-discovered from `.opencode/skills`; load as skill ID `changesets-opencode` or mention `@changesets-opencode` |
| Claude Code | `.claude/skills/changesets-claude/SKILL.md` | Auto-discovered from `.claude/skills`; invoke `/changesets-claude` |
| Codex | `.agents/skills/changesets-codex/SKILL.md` | Auto-discovered from `$REPO_ROOT/.agents/skills`; invoke `$changesets-codex` |

The IDs are deliberately different because OpenCode also discovers
`.claude/skills` and `.agents/skills` as compatibility sources; unique IDs avoid
one skill silently overriding another. `AGENTS.md` and `CLAUDE.md` point to the
skills and to this guide. Edit the relevant `SKILL.md` in place to update a rule,
then mirror the change in the other two files.
