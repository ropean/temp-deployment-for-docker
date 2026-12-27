# syntax=docker/dockerfile:1
FROM node:24.24.0-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6 AS build
WORKDIR /src
COPY package.json src/main.js ./
RUN node --check main.js && mkdir -p /out/app /out/data && cp package.json main.js /out/app/

FROM gcr.io/distroless/nodejs24-debian13@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe
WORKDIR /app
COPY --from=build /out/app ./
COPY --from=build --chown=10001:10001 /out/data /data
USER 10001:10001
EXPOSE 5030
HEALTHCHECK --interval=10s --timeout=5s --start-period=10s --retries=3 \
  CMD ["/nodejs/bin/node", "/app/main.js", "healthcheck"]
ENTRYPOINT ["/nodejs/bin/node", "/app/main.js"]
