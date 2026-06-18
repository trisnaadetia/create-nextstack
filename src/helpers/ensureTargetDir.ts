import path from "node:path";
import fs from "fs-extra";
import * as p from "@clack/prompts";

import { logger } from "../utils/logger.js";

export interface TargetDirInfo {
  /**
   * Whether the directory already existed before we touched it. When false, a
   * failed generation may safely delete the directory entirely (rollback).
   */
  existedBefore: boolean;
}

/**
 * Ensure the target directory is ready for scaffolding.
 *
 * - Missing or empty → proceed.
 * - Non-empty + interactive → ask to clear / overwrite / cancel.
 * - Non-empty + non-interactive → error out (no destructive guesswork).
 */
export async function ensureTargetDir(
  projectDir: string,
  interactive: boolean,
): Promise<TargetDirInfo> {
  const existedBefore = await fs.pathExists(projectDir);
  const isEmpty =
    !existedBefore || (await fs.readdir(projectDir)).length === 0;

  if (isEmpty) return { existedBefore };

  const name = path.basename(projectDir);

  if (!interactive) {
    logger.error(
      `Directory "${name}" already exists and is not empty. Aborting.`,
    );
    process.exit(1);
  }

  const action = await p.select({
    message: `Directory "${name}" is not empty. How do you want to proceed?`,
    initialValue: "cancel",
    options: [
      { value: "clear", label: "Clear the directory and continue" },
      { value: "ignore", label: "Continue without clearing (may overwrite files)" },
      { value: "cancel", label: "Cancel" },
    ],
  });

  if (p.isCancel(action) || action === "cancel") {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  if (action === "clear") {
    await fs.emptyDir(projectDir);
  }

  return { existedBefore };
}
