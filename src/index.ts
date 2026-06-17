import path from "node:path";
import * as p from "@clack/prompts";
import pc from "picocolors";

import { renderTitle } from "./utils/renderTitle.js";
import { logger } from "./utils/logger.js";
import { getPkgManager } from "./utils/getPkgManager.js";
import { runCli, resolveStack } from "./cli/index.js";
import { type ProjectConfig } from "./types.js";
import { createProject } from "./helpers/createProject.js";

async function main() {
  renderTitle();

  const { appName, flags, stackOverrides } = await runCli();

  const projectDir = path.resolve(process.cwd(), appName);
  const pkgManager = flags.pm ?? getPkgManager();

  // Phase 4: stack = defaults merged with flag overrides.
  // The full interactive questionnaire arrives in Phase 5.
  const config: ProjectConfig = {
    appName,
    projectDir,
    pkgManager,
    stack: resolveStack(stackOverrides),
    install: flags.install,
    git: flags.git,
  };

  const s = p.spinner();
  s.start("Scaffolding your project");
  await createProject(config);
  s.stop("Project scaffolded");

  p.note(
    [
      `${pc.bold("Location:")} ${projectDir}`,
      `${pc.bold("Package manager:")} ${pkgManager}`,
    ].join("\n"),
    "Done",
  );

  logger.success(`\nNext: cd ${appName} && ${pkgManager} install && ${pkgManager} run dev`);
  logger.dim("(Phase 2 — base template only. Stack installers arrive next.)");
}

main().catch((err) => {
  logger.error("\nUnexpected error:");
  console.error(err);
  process.exit(1);
});
