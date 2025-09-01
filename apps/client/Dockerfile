# Stage 1: Install deps with Bun workspaces
FROM oven/bun:1 AS deps
WORKDIR /app

# Copy workspace manifests to install with correct structure
COPY package.json ./
COPY apps/client/package.json ./apps/client/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Install all workspace deps (including devDeps for client build)
RUN bun install

# Stage 2: Build client
FROM oven/bun:1 AS builder
WORKDIR /app

COPY --from=deps /app /app
# Copy source
COPY apps/client ./apps/client
COPY packages/shared ./packages/shared

# Build-time public envs
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_WS_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_WS_URL=${NEXT_PUBLIC_WS_URL}

WORKDIR /app/apps/client
RUN bun run build

# Stage 3: Runtime
FROM oven/bun:1-slim AS runner
WORKDIR /app/apps/client

# Copy built assets and runtime deps only
COPY --from=builder /app/apps/client/.next ./.next
COPY --from=builder /app/apps/client/public ./public
## Node resolves modules by walking up directories; keep workspace node_modules at /app
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
WORKDIR /app/apps/client
COPY --from=builder /app/apps/client/package.json ./package.json

# If the app imports from the shared package at runtime, include it
WORKDIR /app
COPY --from=builder /app/packages/shared ./packages/shared
WORKDIR /app/apps/client

ENV NODE_ENV=production
EXPOSE 3000
CMD ["bun", "run", "start"]
