# Image de production du site IA en santé (Next.js en mode standalone + Payload CMS).
# Les variables NEXT_PUBLIC_* sont figées au moment de la construction : elles passent en --build-arg.

FROM node:22-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://ia-en-sante.fr
ARG NEXT_PUBLIC_FORUM_URL=
ARG NEXT_PUBLIC_GTM_ID=
ARG NEXT_PUBLIC_GA4_ID=
ARG NEXT_PUBLIC_HUBSPOT_PORTAL_ID=
ARG NEXT_PUBLIC_HUBSPOT_SCRIPT_HOST=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_FORUM_URL=$NEXT_PUBLIC_FORUM_URL \
    NEXT_PUBLIC_GTM_ID=$NEXT_PUBLIC_GTM_ID \
    NEXT_PUBLIC_GA4_ID=$NEXT_PUBLIC_GA4_ID \
    NEXT_PUBLIC_HUBSPOT_PORTAL_ID=$NEXT_PUBLIC_HUBSPOT_PORTAL_ID \
    NEXT_PUBLIC_HUBSPOT_SCRIPT_HOST=$NEXT_PUBLIC_HUBSPOT_SCRIPT_HOST \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production
# Valeurs factices : la construction n'ouvre pas la base de données.
RUN DATABASE_URL=postgres://build:build@127.0.0.1:1/build PAYLOAD_SECRET=build-only npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 MEDIA_DIR=/app/media
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p /app/media && chown nextjs:nodejs /app/media
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1
CMD ["node", "server.js"]
