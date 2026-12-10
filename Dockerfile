FROM node:26.13-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
ENV CI=true
RUN npm install --global "$(node -p 'require("./package.json").packageManager')"
RUN pnpm install --frozen-lockfile
COPY . .
ARG SITE_URL
ARG VITE_CRISP_WEBSITE_ID
RUN test -n "$SITE_URL"
ENV VITE_SITE_URL=$SITE_URL VITE_CRISP_WEBSITE_ID=$VITE_CRISP_WEBSITE_ID
RUN pnpm build && pnpm prune --prod

FROM node:26.13-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 MIGRATIONS_DIR=/app/migrations DB_PATH=/data/beautycode.db
COPY --from=build /app/.output ./.output
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/migrations ./migrations
COPY --from=build /app/scripts/backup.ts /app/scripts/restore.ts ./scripts/
COPY --from=build /app/src/server/backup.ts /app/src/server/config.ts /app/src/server/migrations.ts /app/src/server/storage.ts /app/src/server/transaction.ts ./src/server/
RUN mkdir -p /data && chown node:node /data
USER node
CMD ["node", ".output/server/index.mjs"]
