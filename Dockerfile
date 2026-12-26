FROM node:20-alpine

WORKDIR /app

# 仅复制服务端运行所需的精简文件（零外部 npm 依赖）
COPY server.js index.html VERSION manifest.webmanifest logo-mark.png logo-full.png app-icon.png ./

ENV PORT=8080
ENV HOST=0.0.0.0
ENV DATA_DIR=/data
ENV BACKUP_DIR=/data/backups
ENV DISCOVERY_PORT=41234

VOLUME ["/data"]

EXPOSE 8080/tcp
EXPOSE 41234/udp

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1

CMD ["node", "server.js"]
