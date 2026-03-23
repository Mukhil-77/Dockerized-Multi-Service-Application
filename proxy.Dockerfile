FROM nginxinc/nginx-unprivileged:alpine-slim

COPY nginx.conf /etc/nginx/conf.d/default.conf

USER root
RUN chown 101:101 /etc/nginx/conf.d/default.conf && \
    chmod 644 /etc/nginx/conf.d/default.conf
USER 101

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080 || exit 1

EXPOSE 8080