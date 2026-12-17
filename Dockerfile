# This dependency image contains no application or test code.
FROM node:24-bookworm-slim AS dependencies
WORKDIR /deps
COPY package.json package-lock.json ./
RUN npm ci --include=dev --ignore-scripts --no-audit --no-fund

FROM node:24-bookworm-slim
COPY --from=dependencies /deps/node_modules /node_modules
ENV PATH="/node_modules/.bin:${PATH}" HOME=/tmp
WORKDIR /work
USER 10001:10001
CMD ["node", "--version"]
