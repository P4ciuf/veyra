# Veyra · Roadmap

Development plan for Veyra, organized in incremental phases. Each phase delivers something usable and prepares the next one.

**Legend:** `[ ]` to do · `[~]` in progress · `[x]` done

---

## Overview

| Phase | Name                 | Goal                                   | Outcome                                 |
| ----- | -------------------- | -------------------------------------- | --------------------------------------- |
| 0     | Foundations          | Stack, repo, design, data model        | Project ready for development           |
| 1     | Accounts and catalog | Auth, basic dashboard, bot catalog     | Browsable website                       |
| 2     | Web distribution     | Configuration and package generation   | **MVP**: working download               |
| 3     | Official Discord bot | Distribution from Discord              | Consistent website ↔ Discord experience |
| 4     | Reviews and guides   | Feedback and documentation             | Catalog with ratings                    |
| 5     | Tickets and support  | Integrated website ↔ Discord support   | Centralized assistance                  |
| 6     | Private testing      | Private categories on Discord          | Try bots before downloading             |
| 7     | Submission system    | Bot proposal, review and publication   | Community contributions                 |
| 8     | Hardening and launch | Security, testing, performance, launch | **Public release 1.0**                  |
| 9     | Post-launch          | Growth and evolution                   | Continuous improvement                  |

---

## Current status

### Completed

- **Foundations (Phase 0):** stack decisions, pnpm monorepo and conventions, CI (lint, typecheck, build, test), Apache-2.0 license, community policies, VBS and the `veyra.json` JSON Schema, brand identity and roles (`package.json`, `.github/workflows/ci.yml`, `schemas/bot-metadata.schema.json`, `docs/bot-standard/`).
- **Data model (Phase 0):** users, auth/OAuth adapter tables, categories, bots, reviews, tickets, warnings and requests, plus independent `BotVersion` history and optional-user `Distribution` records with expiry; seven migrations, the last one destructive (drops `Bot.filePath`/`version` and `BotVersion.filePath`/`changelog`, adds `BotVersion.repositoryUrl`). The schema also carries unmigrated Better Auth changes (`User.passwordHash` nullable, `User.authEmailVerified`) (`packages/database/prisma/`, `docs/data-model.md`).
- **Data layer:** Prisma 7 package with PostgreSQL adapter, lazy `prisma` barrel and typed repositories (`packages/database/prisma/`, `packages/database/src/`). No application imports it today.
- **Official Discord bot (Phase 3, setup):** env validation, recursive interaction loader, REST registration of loaded slash commands and an `interactionCreate` dispatcher that routes commands, buttons, menus and modals (`apps/discordBot/src/`, `docs/architecture.md`).
- **Quality and deployment:** 62 root-level Vitest files covering the NestJS server, bot, site, database, shared, nginx and schema; multi-stage Docker images and the Compose/nginx stack (`tests/`, `apps/*/Dockerfile`, `docker-compose.yaml`). Lint and build pass; typecheck and 11 tests currently fail after the server `PORT` removal (see [Testing](./docs/testing.md)).
- **Tooling:** CI pins pnpm 12.23.0 like `devEngines` and the application Dockerfiles (`.github/workflows/ci.yml`, `package.json`).
- **Documentation:** `docs/` guides and `docs/api_documentation.md` as the canonical internal API reference; no Swagger/OpenAPI spec exists in the repository.

### In Progress

- **Deploy the official Discord bot (Phase 3):** the code is complete, but publishing it to Discord needs real `DISCORD_TOKEN`/`DISCORD_CLIENT_ID` credentials and an externally consequential deployment, which is not performed in this environment (`apps/discordBot/src/main.ts`).
### Removed

- **Accounts (Phase 1):** registration, sign-in, sign-out and linked-provider settings were removed on 2026-11-28 together with all site APIs except `GET /api/health`; the separate NestJS service in `apps/server` is unaffected. The data-layer models and typed repositories remain for a future implementation; see [Internal API notes](./docs/api_documentation.md).

---

## Phase 0 · Foundations

**Goal:** define the technical and product foundations before writing application code.

- [x] Choose the stack (frontend, bot, backend and database decided; package storage and hosting remain TBD)
- [x] Create repository, monorepo structure and code conventions
- [x] Set up CI (lint, typecheck, test, build)
- [x] Define the project license
- [x] Write `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`
- [x] Design the data model: users (with auth/OAuth adapter tables), bots with independent `BotVersion` history, categories, reviews, tickets, warnings, bot-add and authorization requests, plus per-user `Distribution` records with 72h expiry; seven migrations are present (`docs/data-model.md`)
- [x] Define the **Veyra bot standard**: `veyra.json`, `global_settings.json`, `.env.example`, README, license
- [x] Define the catalog metadata format ([Veyra Bot Metadata Specification](./docs/specifications/bot-metadata.md), [JSON Schema](./schemas/bot-metadata.schema.json))
- [x] Create brand identity and design system (logo, colors, components)
- [x] Create and structure the official Discord server (channels, roles, categories)
- [x] Define roles and permissions: user, contributor, staff, admin

**Done when:** core stack decisions are recorded, the repo has working CI, and the data model and bot standard are documented.

---

## Phase 1 · Accounts and catalog

**Goal:** a website where users can register and browse bots.

### Authentication

- [ ] Registration (removed with the account APIs; to be reimplemented)
- [ ] Login with secure sessions (removed)
- [ ] Logout and session management (removed with the `/signout` page)
- [ ] Password recovery
- [ ] Rate limiting on login and registration
- [ ] Secure password hashing (helpers retained in `packages/database/src/hash.ts`, no endpoint uses them)
- [ ] Discord login and Discord account linking (removed)
- [ ] GitHub and Google OAuth sign-in alongside Discord (removed)
- [ ] Registration API and `/register` page with client-side validation (removed)
- [ ] Verify OAuth end to end against live GitHub/Google/Discord providers (blocked: no OAuth API exists anymore)

### User dashboard (basic)

- [ ] Profile and personal information
- [ ] Section structure: distributions, requests, tickets, reviews

### Catalog

- [ ] Catalog data model with categories and versions
- [ ] Catalog page with category filters and search
- [ ] Bot detail page: description, versions, requirements, license, documentation
- [ ] Load at least 2-3 initial bots for testing

**Done when:** a user can register, log in and browse the catalog.

---

## Phase 2 · Web distribution (MVP)

**Goal:** the core of the product, from selection to download.

### Distribution wizard

- [ ] Category selection
- [ ] Bot selection
- [ ] Version selection
- [ ] Bot configuration (name, description)
- [ ] Dynamic form for environment variables, generated from the `variables` array in the bot's [`veyra.json`](./docs/specifications/bot-metadata.md)
- [ ] Validation of submitted fields

### Distribution Service

- [ ] Retrieve the selected version branch of the bot's own repository into an isolated workspace (the original repository and its branches stay unchanged)
- [ ] Automatic update of `global_settings.json`
- [ ] `.env` generation with user values
- [ ] Apply **Veyra branding** (activity `Taken by Veyra`, description with the attribution block defined by the Veyra Bot Standard)
- [ ] Package creation (zip)
- [ ] Package storage
- [ ] Signed download link with **72-hour** expiration
- [ ] Automatic cleanup of expired packages

### Environment variable privacy

- [ ] No sensitive values in logs
- [ ] No sensitive values in embeds or public pages
- [ ] No persistence of values after generation (unless explicitly consented)
- [ ] Isolation: no user can access other users' packages

### Dashboard

- [ ] Distribution history
- [ ] Still-valid downloads and expiration status
- [ ] Ability to regenerate a package

**Done when:** a user configures a bot on the website and downloads a working, customized package.

---

## Phase 3 · Official Discord bot (distribution)

**Goal:** replicate distribution on Discord, with an experience consistent with the website.

- [x] Set up the official bot: env validation, interaction loader, REST command registration, an `interactionCreate` dispatcher and login are in place, so loaded handlers reach Discord (`apps/discordBot/src/`)
- [~] Deploy the official bot to Discord (blocked: real `DISCORD_TOKEN`/`DISCORD_CLIENT_ID` credentials and an external deployment are required; no deployment was performed)
- [ ] **Main Panel** with interactive menu
- [ ] Category selection
- [ ] Version selection
- [ ] **Distribution Modal**: name, description, reference link (optional)
- [ ] **Distribution Embed**: name, description, category, version, link, 72h download link
- [ ] Reuse the Distribution Service shared with the website (no duplicated logic)
- [ ] DM with setup and hosting guide
- [ ] Handle users with closed DMs (fallback)
- [ ] Discord ↔ website account linking, so distributions show up in the dashboard
- [ ] Rate limiting and anti-abuse

**Done when:** full distribution from Discord, with the same rules and result as the website.

---

## Phase 4 · Reviews and guides

**Goal:** community feedback and hosting documentation.

### Reviews

- [ ] Rating (stars) and comment
- [ ] One review per user per bot, editable
- [ ] Reviews allowed only after the bot has been distributed to the user
- [ ] Overall rating in the catalog
- [ ] Review list on the bot page
- [ ] Reviews can also be left from Discord
- [ ] Review management in the dashboard
- [ ] Moderation: reporting and deletion by staff

### Guides

- [ ] Guides section on the website
- [ ] Guides for configuring, using and hosting bots
- [ ] Guide sent by DM after distribution

**Done when:** every bot has a rating, reviews and an accessible guide.

---

## Phase 5 · Tickets and support

**Goal:** centralized support across website and Discord.

### From the website

- [ ] Open a ticket from the dashboard: category, subject, description
- [ ] Attachments
- [ ] Unique ID per ticket
- [ ] Conversation view and history

### Discord integration

- [ ] Automatic creation of a dedicated channel in the support category
- [ ] Permissions: only staff and the user involved
- [ ] Two-way message sync website ↔ Discord
- [ ] Attachment sync
- [ ] Staff replies from Discord, user replies from the website (and Discord, if linked)

### Management

- [ ] Open / Closed status
- [ ] Closing by staff
- [ ] Conversation archiving on close
- [ ] Notifications for new replies

**Done when:** a ticket opened from the website is handled by staff on Discord and the conversation stays in sync.

---

## Phase 6 · Private testing

**Goal:** try bots inside Discord before downloading them.

> ⚠️ Technically the most complex phase: it requires running catalog bots in a controlled environment. An architectural decision is needed in Phase 0 (see [Risks](#risks-and-open-questions)).

- [ ] Command to create a private category
- [ ] Automatic permissions: owner and invitees only
- [ ] `#・guide` channel always first, read-only, with the complete guide
- [ ] Testing channels inside the category
- [ ] Interactive menu to select the bot to test
- [ ] Start and stop of the test bot
- [ ] Invite and remove other users (owner only)
- [ ] Infrastructure to run test bots in an isolated sandbox
- [ ] Limits: categories per user, duration, resources
- [ ] Automatic cleanup of inactive categories
- [ ] Ability to delete your own category

**Done when:** a user creates a private category, picks a bot, tries it and invites others.

---

## Phase 7 · Submission system

**Goal:** let the community contribute new bots.

### Request

- [ ] Form from the dashboard: name, description, category
- [ ] Public GitHub repository dedicated to one bot, with one branch per version (an initial file upload may be supported for review)
- [ ] Contributor data: Discord name, GitHub profile, portfolio (optional)
- [ ] Automatic check of minimum requirements (public repo, license, README, `.env.example`, `veyra.json`)
- [ ] Validate `veyra.json` against the [official JSON Schema](./schemas/bot-metadata.schema.json) and run the semantic checks (duplicate variable names, SPDX identifiers, license policy, credentials)

### Staff review

- [ ] Staff panel with all request information
- [ ] `Pending` / `Approved` / `Rejected` states
- [ ] Mandatory reason on rejection
- [ ] Verification of repository, code and licenses (project and dependencies)
- [ ] User notification (website and Discord) on every status change
- [ ] Status visible in the dashboard

### Publication

- [ ] Final upload modal after approval (files or GitHub link)
- [ ] Source code acquisition
- [ ] **Technical and security checks** before publication
  - [ ] Dependency and known-vulnerability scan
  - [ ] Scan for malware, hardcoded secrets, suspicious behavior
  - [ ] Manual code review
  - [ ] Compatibility check with the Veyra standard (`veyra.json`, `global_settings.json`, `.env.example`)
  - [ ] Catalog metadata extraction from the validated `veyra.json`
- [ ] Integration into the catalog with independent versions, each published on its own branch of the bot's repository
- [ ] Contributor credit on the bot page
- [ ] Update handling: a new version is proposed by the contributor on a new branch of the same repository

**Done when:** a contributor submits a bot, staff approves it and the bot appears in the catalog.

---

## Phase 8 · Hardening and 1.0 launch

**Goal:** make the platform secure, stable and ready for the public.

### Security

- [ ] Audit of authentication and session handling
- [ ] Verify that no `.env` ends up in logs, errors or monitoring
- [ ] Verify that 72h links actually expire
- [ ] Protection against path traversal, injection and upload abuse
- [ ] Global rate limiting and anti-spam
- [ ] Backup and disaster recovery plan
- [ ] Penetration test or external review

### Quality

- [ ] Unit and integration tests on the Distribution Service
- [ ] End-to-end tests of the full flow (web and Discord)
- [ ] Load testing
- [ ] Accessibility and responsive design
- [ ] Monitoring, alerting and logging (without sensitive data)

### Legal and policy

- [ ] Terms of service and privacy policy (GDPR)
- [ ] Bot publication policy and handling of reports/removals
- [ ] Account and data deletion requests

### Launch

- [ ] Closed beta with selected users
- [ ] Feedback collection and fixes
- [ ] High-quality initial catalog
- [ ] Complete documentation
- [ ] **Release 1.0**

---

## Phase 9 · Post-launch

Ideas to evaluate based on community feedback:

- [ ] Updates for bots already downloaded (new version notifications)
- [ ] Per-version changelog
- [ ] Guided hosting or one-click deploy options
- [ ] Veyra CLI to download and configure bots from the terminal
- [ ] Contributor statistics (downloads, ratings)
- [ ] Public contributor profiles
- [ ] Badge and recognition system
- [ ] Tags, advanced search and featured bots
- [ ] Public catalog API
- [ ] Localization (Italian / English)
- [ ] User reporting of problematic bots

---

## Risks and open questions

| Topic                          | Risk                                                       | To decide                                                                                        |
| ------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Security of submitted bots** | A malicious bot in the catalog harms users                 | Scanning pipeline + mandatory manual review in Phase 7                                           |
| **Private testing**            | Running third-party code requires sandboxing and resources | Isolated containers, resource and time limits, dedicated test tokens                             |
| **User tokens and `.env`**     | A credential leak causes direct harm                       | In-memory generation, no persistence, no logging                                                 |
| **Licenses**                   | Distributing code with incompatible licenses               | License check during review; list of allowed licenses                                            |
| **Mandatory branding**         | A user can remove it from the downloaded code              | Clarify in policy that branding is a condition of use; accept it is a rule, not a technical lock |
| **Costs**                      | Storage, bandwidth and sandboxes on a free service         | Package expiry, per-user quotas, sustainable hosting                                             |
| **Moderation**                 | Review workload grows with the catalog                     | Staff tooling, standard checklists, new moderation roles                                         |
| **Discord ToS / rate limits**  | Mass creation of channels, categories and DMs              | Queues, throttling and per-user limits                                                           |
| **Schema/migration drift**     | Better Auth fields exist in the Prisma schema but no SQL migration applies them | Add a migration making `User.passwordHash` nullable and adding `User.authEmailVerified` |

---

## Milestones

| Milestone               | Phases | Content                               |
| ----------------------- | ------ | ------------------------------------- |
| **M1 · Internal alpha** | 0–2    | Website, catalog and web distribution |
| **M2 · Closed beta**    | 3–5    | Discord bot, reviews, tickets         |
| **M3 · Open beta**      | 6–7    | Private testing and submissions       |
| **M4 · Release 1.0**    | 8      | Security, testing and public launch   |

---

_This roadmap is a living document: priorities and content may change based on feedback, resources and technical discoveries._
