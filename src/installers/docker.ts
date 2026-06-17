import type { Installer } from "./index.js";

/** Dockerfile + docker-compose + .dockerignore for containerized deploys. */
export const dockerInstaller: Installer = async (ctx) => {
  await ctx.copyExtra("docker/Dockerfile", "Dockerfile");
  await ctx.copyExtra("docker/dockerignore", ".dockerignore");
  await ctx.copyExtra("docker/docker-compose.yml", "docker-compose.yml");
};
