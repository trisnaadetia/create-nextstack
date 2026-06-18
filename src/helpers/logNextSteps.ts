import pc from "picocolors";

import type { ProjectConfig } from "../types.js";

/** Print the post-scaffold instructions tailored to the chosen stack. */
export function logNextSteps(config: ProjectConfig, installed: boolean): void {
  const { appName, pkgManager, stack } = config;
  const runCmd = pkgManager === "npm" ? "npm run" : pkgManager;

  const steps: string[] = [];
  if (appName !== ".") steps.push(`cd ${appName}`);
  if (!installed) {
    steps.push(`${pkgManager} install`);
  }

  // Features that require filling in environment variables before running.
  const needsEnv = stack.orm !== "none" || stack.auth !== "none";
  if (needsEnv) {
    steps.push(`# fill in your secrets in ${pc.cyan(".env")}`);
  }
  if (stack.orm === "prisma") {
    steps.push(`${runCmd} db:push   # sync your Prisma schema`);
  } else if (stack.orm === "drizzle") {
    steps.push(`${runCmd} db:push   # sync your Drizzle schema`);
  }

  steps.push(`${runCmd} dev`);

  console.log(`\n${pc.bold(pc.green("Next steps:"))}`);
  for (const step of steps) {
    console.log(`  ${pc.dim("›")} ${step}`);
  }
  console.log();
}
