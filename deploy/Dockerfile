FROM node:20-alpine

WORKDIR /app
COPY server.js VERSION index.html ./
COPY assets/ ./assets/

ENV PORT=8080
ENV HOST=0.0.0.0
ENV DATA_DIR=/data
VOLUME ["/data"]

EXPOSE 8080/tcp
EXPOSE 41234/udp

CMD ["node", "server.js"]
