FROM node:24-alpine AS build

RUN corepack enable
RUN corepack prepare pnpm@12.23.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/site/package.json apps/site/next.config.ts apps/site/tsconfig.json ./apps/site/
# The workspace manifests are required for a frozen install; the site itself no
# longer imports any workspace package.
COPY packages/shared ./packages/shared
COPY apps/site/src ./apps/site/src
# globals.css imports the brand tokens by relative path: reproduce that path in the image.
COPY docs/brand-identity/tokens/tokens.css ./docs/brand-identity/tokens/

# Lifecycle scripts are skipped: the site is built explicitly below.
RUN pnpm install --frozen-lockfile --ignore-scripts

# No workspace package or database URL is needed: the only API route is the
# dependency-free health handler.
RUN pnpm --filter site run build
RUN pnpm --filter site --prod deploy /out

# Turbopack does not emit `.next/node_modules` for every build (the current
# fully prerendered site emits none). Copy it only when present, replacing any
# copy that `pnpm deploy` already made. These links were generated for the
# deeper apps/site workspace layout; the deployed package sits two directory
# levels higher, so drop two "../" segments to resolve against /out/node_modules.
RUN if [ -d apps/site/.next/node_modules ]; then \
      mkdir -p /out/.next && \
      rm -rf /out/.next/node_modules && \
      cp -a apps/site/.next/node_modules /out/.next/node_modules && \
      for link in /out/.next/node_modules/* /out/.next/node_modules/*/*; do \
        [ -L "$link" ] || continue; \
        target=$(readlink "$link"); \
        rm -f "$link"; \
        ln -s "${target#../../}" "$link"; \
      done; \
    fi

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /out ./

# `next` is not on PATH in the runtime stage: the deployed package exposes it
# through its local node_modules/.bin created by `pnpm deploy`.
CMD ["node_modules/.bin/next", "start"]