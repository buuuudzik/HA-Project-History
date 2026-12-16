FROM node:24-alpine
WORKDIR /app
COPY server.mjs package.json config.yaml ./
COPY web ./web
COPY bridge ./bridge
CMD ["node", "server.mjs"]
