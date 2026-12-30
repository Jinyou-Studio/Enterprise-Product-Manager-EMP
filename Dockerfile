FROM node:20-alpine AS build

WORKDIR /app

# Build TypeScript sources into the zero-runtime-dependency server.js and index.html
COPY package.json package-lock.json tsconfig.json tsconfig.frontend.json ./
RUN npm ci --no-audit --no-fund
COPY server.ts ./
COPY src ./src
COPY scripts/assemble.py ./scripts/
COPY shared ./shared
COPY VERSION manifest.webmanifest emp-logo-mark.png emp-logo-mark-dark.png emp-logo-light.png emp-logo-dark.png emp-icon.png geo-cn.json ./
RUN npm run build:server && npm run build:frontend

FROM node:20-alpine

WORKDIR /app

# Runtime image stays dependency-free: only compiled server.js + static assets
COPY --from=build /app/server.js /app/index.html /app/VERSION /app/manifest.webmanifest /app/emp-logo-mark.png /app/emp-logo-mark-dark.png /app/emp-logo-light.png /app/emp-logo-dark.png /app/emp-icon.png /app/geo-cn.json ./

ENV PORT=8080
# 无头主机可通过安装参数/环境变量等效设置角色，不依赖图形引导页
ENV EMP_ROLE=headless_host
ENV HOST=0.0.0.0
ENV DATA_DIR=/data
ENV BACKUP_DIR=/data/backups
ENV DISCOVERY_PORT=41234

VOLUME ["/data"]

# HTTP 端口可由 PORT 环境变量覆盖（PORT=0 由系统分配），EXPOSE 仅为默认声明
EXPOSE 8080/tcp
EXPOSE 41234/udp

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1

CMD ["node", "server.js"]
