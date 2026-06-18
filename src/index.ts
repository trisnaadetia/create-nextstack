import path from "node:path";
import fs from "fs-extra";
import * as p from "@clack/prompts";
import pc from "picocolors";

import { renderTitle } from "./utils/renderTitle.js";
import { logger } from "./utils/logger.js";
import { getPkgManager } from "./utils/getPkgManager.js";
import { runCli, resolveStack } from "./cli/index.js";
import { promptStack } from "./cli/prompts.js";
import { type ProjectConfig } from "./types.js";
import { createProject } from "./helpers/createProject.js";
import { ensureTargetDir } from "./helpers/ensureTargetDir.js";
import { installDependencies } from "./helpers/installDependencies.js";
import { initGit } from "./helpers/initGit.js";
import { formatProject } from "./helpers/formatProject.js";
import { logNextSteps } from "./helpers/logNextSteps.js";

async function main() {
  renderTitle();

  const { appName, flags, stackOverrides } = await runCli();
  const projectDir = path.resolve(process.cwd(), appName);
  const interactive = !flags.default;

  // 1. Resolve configuration (defaults+flags, or the interactive questionnaire).
  let config: ProjectConfig;
  if (flags.default) {
    config = {
      appName,
      projectDir,
      pkgManager: flags.pm ?? getPkgManager(),
      stack: resolveStack(stackOverrides),
      install: flags.install,
      git: flags.git,
    };
  } else {
    const result = await promptStack(flags, stackOverrides);
    config = {
      appName,
      projectDir,
      pkgManager: result.pkgManager,
      stack: result.stack,
      install: result.install,
      git: result.git,
    };
  }

  // 2. Make sure the target directory is usable.
  const { existedBefore } = await ensureTargetDir(projectDir, interactive);

  // 3. Generate the project (with rollback on failure).
  const s = p.spinner();
  s.start("Scaffolding your project");
  try {
    await createProject(config);
    s.stop("Project scaffolded");
  } catch (err) {
    s.stop("Scaffolding failed");
    if (!existedBefore) {
      // We created this directory — clean it up so nothing half-built remains.
      await fs.remove(projectDir).catch(() => {});
    }
    throw err;
  }

  // 4. Install dependencies (failure is recoverable — warn, don't roll back).
  let installed = false;
  if (config.install) {
    try {
      await installDependencies(projectDir, config.pkgManager);
      installed = true;
    } catch {
      logger.warn(
        `Could not install dependencies. Run "${config.pkgManager} install" manually.`,
      );
    }
  }

  // 5. Format the generated code (best-effort, needs deps).
  if (installed) await formatProject(projectDir, config.pkgManager);

  // 6. Initialize git.
  if (config.git) await initGit(projectDir);

  // 7. Done + next steps.
  p.outro(pc.green(`Created ${pc.bold(appName)} 🎉`));
  logNextSteps(config, installed);
}

main().catch((err) => {
  logger.error("\nSomething went wrong while creating your project:");
  console.error(err instanceof Error ? err.message : err);
  logger.dim(
    "\nIf you think this is a bug, please report it at https://github.com/your-org/create-nextstack/issues",
  );
  process.exit(1);
});
