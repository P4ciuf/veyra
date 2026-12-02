FROM node:24-alpine AS build

RUN corepack enable && corepack prepare pnpm@12.23.0 --activate

WORKDIR /app

# Manifests and lockfile first so the dependency layer is reused when only
# sources change. The server declares `shared` and `database` as workspace
# packages, so their manifests must be present for the frozen install to link
# them; the root tsconfigs are needed by the TypeScript builds below.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/server/package.json apps/server/nest-cli.json apps/server/tsconfig.json apps/server/tsconfig.build.json ./apps/server/
COPY packages/shared/package.json ./packages/shared/
COPY packages/database/package.json ./packages/database/

# Lifecycle scripts need the full sources copied below, so builds are explicit.
RUN pnpm install --frozen-lockfile --filter server... --ignore-scripts

COPY apps/server/src ./apps/server/src
COPY packages/shared ./packages/shared
COPY packages/database ./packages/database

# Both workspace packages expose `dist/` through their exports map, so they are
# built before the server. The database build generates the Prisma client too.
RUN pnpm --filter shared run build \
  && pnpm --filter database run build \
  && pnpm --filter server run build

# Recreates node_modules with production dependencies and injects the built
# workspace packages into the deployed tree.
RUN pnpm --filter server --prod deploy /out

FROM node:24-alpine AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /out ./

USER node
EXPOSE 3000

CMD ["node", "dist/main.js"]
