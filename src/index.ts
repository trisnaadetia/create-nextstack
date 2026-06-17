import * as p from "@clack/prompts";
import pc from "picocolors";

import { renderTitle } from "./utils/renderTitle.js";
import { logger } from "./utils/logger.js";
import { runCli } from "./cli/index.js";

async function main() {
  renderTitle();

  const { appName, flags } = await runCli();

  // Phase 1 skeleton: confirm parsing works end-to-end.
  // Subsequent phases plug the stack questionnaire + project generation here.
  p.note(
    [
      `${pc.bold("Project:")} ${appName}`,
      `${pc.bold("Install deps:")} ${flags.install ? "yes" : "no"}`,
      `${pc.bold("Init git:")} ${flags.git ? "yes" : "no"}`,
    ].join("\n"),
    "Parsed configuration",
  );

  logger.dim("\n(Phase 1 skeleton — project generation arrives in later phases.)");
}

main().catch((err) => {
  logger.error("\nUnexpected error:");
  console.error(err);
  process.exit(1);
});
