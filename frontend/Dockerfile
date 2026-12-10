# syntax=docker/dockerfile:1

# Development stage (compose.dev.yaml): `ng serve` with the source mounted at /app. It calls the
# backend at http://127.0.0.1:8000 (environment.development.ts), published by the backend container.
# Not the last stage, so a plain `docker build` still produces the production image.
FROM node:24-alpine AS dev
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
EXPOSE 4200
# Polling: file events from a Windows/macOS bind mount don't reach the container.
CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--poll", "1000"]

# Build stage: production build of the Angular app (API base URL `/api`).
FROM node:24-alpine AS builder
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Runtime stage: non-root nginx serving the build and proxying /api/ to the backend.
FROM nginxinc/nginx-unprivileged:1.29-alpine
# Where nginx proxies /api/ (filled into the config template at start-up).
ENV BACKEND_URL=http://backend:8000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /build/dist/cheap-flights-frontend/browser /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
