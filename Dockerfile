FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine-slim

COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

USER root
RUN chown 101:101 /etc/nginx/conf.d/default.conf && \
    chmod 644 /etc/nginx/conf.d/default.conf && \
    mkdir -p /var/cache/nginx/client_temp && \
    chown -R 101:101 /var/cache/nginx
USER 101

# Use 127.0.0.1 + more lenient timing
HEALTHCHECK --interval=20s --timeout=5s --start-period=30s --retries=10 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080 || exit 1

EXPOSE 8080