import { execa } from "execa";
import * as p from "@clack/prompts";

import type { PackageManager } from "../utils/getPkgManager.js";

/**
 * Install dependencies with the chosen package manager.
 *
 * Throws on failure so the caller can decide how to surface it. The generated
 * project is left intact — a failed install is recoverable by re-running it.
 */
export async function installDependencies(
  projectDir: string,
  pkgManager: PackageManager,
): Promise<void> {
  const s = p.spinner();
  s.start(`Installing dependencies with ${pkgManager}`);
  try {
    await execa(pkgManager, ["install"], { cwd: projectDir });
    s.stop("Dependencies installed");
  } catch (err) {
    s.stop("Dependency installation failed");
    throw err;
  }
}
