# CLAUDE.md

Project instructions for Claude Code.

- Follow the repository conventions in [AGENTS.md](./AGENTS.md): pnpm 12.23.0, Node.js 24, root-level Vitest tests in `tests/`, English comments and docs.
- For any change that affects a versioned app or package, or for release and changelog work, load the `changesets-claude` skill from `.claude/skills/changesets-claude/SKILL.md` (or invoke `/changesets-claude`). It is the authority for changesets, bump levels and release safety rules.
- Full guide: [Versioning and releases](./docs/versioning-and-releases.md).
