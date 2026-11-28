FROM node:24-alpine AS build

RUN corepack enable
RUN corepack prepare pnpm@12.23.0 --activate

WORKDIR /app

# workspace manifests and tsconfigs (cacheable install layer). The bot declares
# `database: workspace:*`, so that package's manifest must be present too or the
# frozen-lockfile install cannot resolve the workspace link.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/discordBot/package.json apps/discordBot/tsconfig.json ./apps/discordBot/
COPY packages/shared ./packages/shared

# Workspace `prepare` scripts are deliberately skipped here: they need the full
# sources, and building is done explicitly after the source layer is copied.
RUN pnpm install --frozen-lockfile --filter discord-bot... --ignore-scripts

# sources
COPY apps/discordBot/src ./apps/discordBot/src

RUN pnpm -r run build

RUN pnpm --filter discord-bot --prod deploy /out

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /out ./

CMD ["node", "dist/main.js"]