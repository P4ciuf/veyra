FROM node:24-alpine AS build

RUN corepack enable
RUN corepack prepare pnpm@12.23.0 --activate

WORKDIR /app

# Workspace manifests and tsconfigs (cacheable install layer). The bot declares
# both workspace packages, so they must be resolvable for the frozen-lockfile
# install. `pnpm deploy` packs injected workspace copies with their own `prepack`
# build, which needs the database sources and Prisma schema, not just its manifest.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/discordBot/package.json apps/discordBot/tsconfig.json ./apps/discordBot/
COPY packages/shared ./packages/shared
COPY packages/database ./packages/database

# Workspace `prepare` scripts are deliberately skipped here: they need the full
# sources, and building is done explicitly after the source layer is copied.
RUN pnpm install --frozen-lockfile --filter discord-bot... --ignore-scripts

# sources
COPY apps/discordBot/src ./apps/discordBot/src

# Build shared and database before the bot: both expose `dist/` through their
# exports maps, and the database build also generates the Prisma client that its
# packed workspace copy needs.
RUN pnpm -r run build

RUN pnpm --filter discord-bot --prod deploy /out

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /out ./

CMD ["node", "dist/main.js"]