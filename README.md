# temp-deployment-for-docker

A temporary project that tries a deploy through Project Hub: the smallest Node.js application that follows the deployment conventions of [ropean/project-template](https://github.com/ropean/project-template).

- A push to `release` builds and scans the image; the hub then deploys it to the server.
- No port is published: the container is only checked from inside (`/healthz`).
- `/data/starts` counts the starts, to show that the volume survives a deploy.

Locally: `docker compose -f deploy/docker/docker-compose.yml up --build`.
