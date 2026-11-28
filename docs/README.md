# Veyra documentation

Index of the main documents in this directory. The design-system sub-documents are
indexed from [Brand identity and design system](./brand-identity/README.md). The product
vision and feature plan are in the root [README.md](../README.md); the phased development
plan is in [ROADMAP.md](../ROADMAP.md).

## Start here

| Document | Content |
| --- | --- |
| [Getting started](./getting-started.md) | Prerequisites, install, credentials, build, run, and a first verification |
| [Architecture](./architecture.md) | Workspace packages, component map, runtime flows, and current implementation status |

## Reference

| Document | Content |
| --- | --- |
| [Modules and API reference](./modules.md) | Public exports, signatures, registration keys, and edge cases for the bot, shared logger, database package, and site |
| [Data model and storage](./data-model.md) | Prisma models, enums, relations, migration, and known gaps |
| [Configuration](./configuration.md) | Environment variables, dotenv rules, TypeScript/ESLint/Vitest config, and automation files |
| [Internal API notes](./api_documentation.md) | The site health endpoint and the NestJS root route: contracts, internal flow, configuration and curl examples |

## Development and operations

| Document | Content |
| --- | --- |
| [Development workflow](./development.md) | Local setup, package builds and distribution, bot run commands, Docker, quality commands, Git hooks, CI, and the TypeScript 6/7 setup |
| [Contributing and conventions](./contributing.md) | Core pull-request workflow, catalog submission rule, issue reports, coding conventions and quality gates |
| [Versioning and releases](./versioning-and-releases.md) | Changesets model and config, scripts, release workflow, baseline changelog and agent skills |
| [Testing](./testing.md) | Test inventory, commands, mocking conventions, resolution aliases, and coverage caveats |
| [Deployment and operations](./deployment.md) | Container images, Compose stack, nginx proxy, required variables, and known blockers |

## For bot authors

| Document | Content |
| --- | --- |
| [Veyra Bot Metadata Specification](./specifications/bot-metadata.md) | Official `veyra.json` contract: fields, categories, one repository per bot, one branch per version, licensing, validation, and submission integration |
| [bot-metadata.schema.json](../schemas/bot-metadata.schema.json) | Official JSON Schema Draft 2020-12 for `veyra.json`; compiled by the Ajv test, not yet consumed by application code |
| [Adding Your Bot to the Veyra Catalog](./ADDING_BOTS.md) | How to submit a bot from its own GitHub repository, one branch per version, through the official website |
| [Veyra Bot Standard (VBS)](./bot-standard/VBS-SPECIFICATION.md) | VBS v1.0.0: required root files per version branch, variables, Docker, attribution, and open-source licensing |
| [Bot README template](./bot-standard/README.md) | README structure expected from catalog bots |
| [Bot standard assets](./bot-standard/) | Template `.env.example`, `.dockerignore`, `Dockerfile`, `LICENSE`, and `global_settings.json` |

## Design system

| Document | Content |
| --- | --- |
| [Brand identity and design system](./brand-identity/README.md) | Index for logo, colors, typography, tokens, components, layouts, and accessibility |

## Related root documents

This directory is the canonical index for technical documentation. The files below
stay at their conventional repository-root paths; they are linked here rather than
duplicated in `docs/`.

- [README.md](../README.md) — product overview, current implementation status, and development setup.
- [CONTRIBUTING.md](../CONTRIBUTING.md) — contribution workflow for the platform and rules for catalog submissions.
- [ROADMAP.md](../ROADMAP.md) — phases, milestones, and open questions.
- [SECURITY.md](../SECURITY.md) — private vulnerability reporting and scope.
- [CHANGELOG.md](../CHANGELOG.md) — notable changes to the repository.
- [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) — community conduct expectations.
- [ssl/README.md](../ssl/README.md) — TLS certificate pair mounted by the active HTTPS server in `nginx/nginx.conf`.
